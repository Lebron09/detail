import { HttpService } from '@nestjs/axios';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrderStatus } from '@prisma/client';
import { lastValueFrom } from 'rxjs';

import { PrismaService } from '../prisma/prisma.service';

interface AxiosErrorLike {
  response?: { data?: unknown; status?: number };
  message?: string;
}

function isAxiosErrorLike(error: unknown): error is AxiosErrorLike {
  return typeof error === 'object' && error !== null && 'response' in error;
}

function getAxiosErrorData(error: unknown): unknown {
  if (isAxiosErrorLike(error)) return error.response?.data ?? error;
  return error;
}

function getAxiosErrorStatus(error: unknown): number | undefined {
  if (isAxiosErrorLike(error)) return error.response?.status;
  return undefined;
}

interface AmoToken {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at: number;
}

interface AmoCustomFieldValue {
  field_code?: string;
  field_id?: number;
  values: Array<{ value: string | number; enum_code?: string }>;
}

interface AmoContactPayload {
  id?: number;
  name: string;
  custom_fields_values: AmoCustomFieldValue[];
}

interface AmoLeadPayload {
  name: string;
  price: number;
  pipeline_id?: number;
  status_id?: number;
  custom_fields_values?: AmoCustomFieldValue[];
  _embedded: {
    contacts: Array<{ id: number }>;
    tags?: Array<{ name: string }>;
  };
}

interface AmoOrderItem {
  product?: { title?: string } | null;
  quantity: number;
}

interface AmoOrder {
  id: number;
  total: number | string | { toNumber(): number };
  user?: { name?: string | null; phone?: string | null; email?: string | null } | null;
  guestName?: string | null;
  guestPhone?: string | null;
  guestEmail?: string | null;
  items?: AmoOrderItem[];
}

interface AmoExtraData {
  city?: string;
  street?: string;
  building?: string;
  apartment?: string;
  pickupPoint?: string;
  fillWithManager?: boolean;
  paymentMethod?: string;
  comment?: string;
}

const AMO_STATUS_MAP: Record<number, OrderStatus> = {
  79825638: OrderStatus.PENDING,
  80241786: OrderStatus.PROCESSING,
  79824906: OrderStatus.DELIVERED,
  142: OrderStatus.DELIVERED,
  143: OrderStatus.CANCELLED,
  79824742: OrderStatus.SHIPPED,
};

const PAYMENT_LABEL_MAP: Record<string, string> = {
  card: 'Картой',
  cash: 'Наличными',
  installment: 'Рассрочка',
};

@Injectable()
export class AmocrmService implements OnModuleInit {
  private readonly logger = new Logger(AmocrmService.name);
  private readonly baseUrl: string;
  private readonly SETTINGS_KEY = 'amocrm_token';
  private token: AmoToken | null = null;
  private customFieldsMap = new Map<string, number>();

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const subdomain = this.configService.get<string>('AMOCRM_SUBDOMAIN');
    this.baseUrl = `https://${subdomain}.amocrm.ru`;
  }

  async onModuleInit() {
    await this.loadToken();
    if (this.token) {
      await this.loadCustomFields();
    }
  }

  async handleWebhook(body: Record<string, unknown>) {
    this.logger.log('Processing AmoCRM webhook');
    try {
      const leads = (body.leads as Record<string, unknown[]> | undefined)?.status;
      if (!Array.isArray(leads)) return;

      for (const lead of leads as Array<Record<string, unknown>>) {
        const leadId = Number(lead.id);
        const statusId = Number(lead.status_id);
        this.logger.log(`Received status update for Lead #${leadId} to Status #${statusId}`);

        const newStatus = AMO_STATUS_MAP[statusId] ?? null;
        if (newStatus) {
          await this.updateOrderStatus(leadId, newStatus);
        }
      }
    } catch (error) {
      this.logger.error('Error processing webhook', error);
    }
  }

  private async updateOrderStatus(leadId: number, status: OrderStatus) {
    try {
      const order = await this.prisma.order.findFirst({ where: { amocrmId: leadId } });
      if (order) {
        await this.prisma.order.update({ where: { id: order.id }, data: { status } });
        this.logger.log(`Updated Order #${order.id} status to ${status}`);
      } else {
        this.logger.warn(`Order with AmoCRM Lead ID ${leadId} not found`);
      }
    } catch (error) {
      this.logger.error(`Failed to update order status for lead ${leadId}`, error);
    }
  }

  private async loadToken() {
    try {
      const setting = await this.prisma.setting.findUnique({ where: { key: this.SETTINGS_KEY } });
      if (setting?.value) {
        this.token = JSON.parse(setting.value) as AmoToken;
      } else {
        this.logger.warn('No existing amoCRM token found.');
      }
    } catch {
      this.logger.warn('Failed to load amoCRM token from DB.');
    }
  }

  private async saveToken(token: AmoToken) {
    const expiresAt = Date.now() + token.expires_in * 1000;
    this.token = { ...token, expires_at: expiresAt };
    await this.prisma.setting.upsert({
      where: { key: this.SETTINGS_KEY },
      update: { value: JSON.stringify(this.token) },
      create: { key: this.SETTINGS_KEY, value: JSON.stringify(this.token) },
    });
  }

  async getAuthUrl(): Promise<string> {
    const clientId = this.configService.get<string>('AMOCRM_CLIENT_ID');
    const redirectUri = (this.configService.get<string>('AMOCRM_REDIRECT_URI') ?? '').trim();
    return `https://www.amocrm.ru/oauth?client_id=${clientId}&state=technohaos&redirect_uri=${encodeURIComponent(redirectUri)}`;
  }

  async exchangeCode(code: string, redirectUriOverride?: string): Promise<void> {
    const clientId = this.configService.get<string>('AMOCRM_CLIENT_ID');
    const clientSecret = this.configService.get<string>('AMOCRM_CLIENT_SECRET');
    let redirectUri = (redirectUriOverride ?? this.configService.get<string>('AMOCRM_REDIRECT_URI') ?? '').trim();

    const tryExchange = async (uri: string) => {
      const response = await lastValueFrom(
        this.httpService.post(`${this.baseUrl}/oauth2/access_token`, {
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: 'authorization_code',
          code,
          redirect_uri: uri,
        }),
      );
      return response.data as AmoToken;
    };

    try {
      let token: AmoToken;
      try {
        token = await tryExchange(redirectUri);
      } catch (firstError) {
        const altUri = redirectUri.endsWith('/') ? redirectUri.slice(0, -1) : redirectUri + '/';
        if (altUri !== redirectUri) {
          this.logger.warn(`Retrying with alternate redirect_uri: "${altUri}"`);
          token = await tryExchange(altUri);
        } else {
          throw firstError;
        }
      }
      await this.saveToken(token);
      this.logger.log('Successfully exchanged code for amoCRM token');
    } catch (error) {
      this.logger.error(
        `Failed to exchange code. redirect_uri sent: "${redirectUri}"`,
        getAxiosErrorData(error),
      );
      throw error;
    }
  }

  private async refreshToken(): Promise<void> {
    if (!this.token?.refresh_token) throw new Error('No refresh token available');

    const clientId = this.configService.get<string>('AMOCRM_CLIENT_ID');
    const clientSecret = this.configService.get<string>('AMOCRM_CLIENT_SECRET');
    const redirectUri = (this.configService.get<string>('AMOCRM_REDIRECT_URI') ?? '').trim();

    try {
      const response = await lastValueFrom(
        this.httpService.post(`${this.baseUrl}/oauth2/access_token`, {
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: 'refresh_token',
          refresh_token: this.token.refresh_token,
          redirect_uri: redirectUri,
        }),
      );
      await this.saveToken(response.data as AmoToken);
      this.logger.log('Successfully refreshed amoCRM token');
    } catch (error) {
      this.logger.error('Failed to refresh token', getAxiosErrorData(error));
      throw error;
    }
  }

  private async getAccessToken(): Promise<string> {
    if (!this.token) throw new Error('AmoCRM not authenticated. Please provide auth code.');

    const TOKEN_REFRESH_BUFFER_MS = 5 * 60 * 1000;
    if (Date.now() > this.token.expires_at - TOKEN_REFRESH_BUFFER_MS) {
      await this.refreshToken();
    }

    return this.token.access_token;
  }

  private async loadCustomFields() {
    try {
      const accessToken = await this.getAccessToken();
      const response = await lastValueFrom(
        this.httpService.get<{
          _embedded?: { custom_fields?: Array<{ name: string; id: number; code?: string }> };
        }>(`${this.baseUrl}/api/v4/leads/custom_fields`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        }),
      );

      const fields = response.data?._embedded?.custom_fields ?? [];
      this.customFieldsMap.clear();
      for (const field of fields) {
        this.customFieldsMap.set(field.name.toLowerCase(), field.id);
        if (field.code) this.customFieldsMap.set(field.code.toLowerCase(), field.id);
      }
      this.logger.log(`Loaded ${this.customFieldsMap.size} custom field definitions from AmoCRM`);
    } catch (error) {
      this.logger.warn('Failed to load AmoCRM custom fields', (error as Error).message);
    }
  }

  async findContact(phone: string): Promise<number | null> {
    if (!phone || phone.length < 3) return null;

    try {
      const accessToken = await this.getAccessToken();
      const response = await lastValueFrom(
        this.httpService.get<{ _embedded?: { contacts?: Array<{ id: number }> } }>(
          `${this.baseUrl}/api/v4/contacts`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
            params: { query: phone, limit: 1 },
          },
        ),
      );

      const contacts = response.data?._embedded?.contacts;
      return contacts?.length ? contacts[0].id : null;
    } catch (error) {
      if (getAxiosErrorStatus(error) === 204) return null;
      this.logger.error('Error searching contact', getAxiosErrorData(error));
      return null;
    }
  }

  async createContact(name: string, phone: string, email: string): Promise<number> {
    const accessToken = await this.getAccessToken();
    const existingId = await this.findContact(phone);

    const customFields: AmoCustomFieldValue[] = [
      { field_code: 'PHONE', values: [{ value: phone, enum_code: 'WORK' }] },
    ];
    if (email) {
      customFields.push({ field_code: 'EMAIL', values: [{ value: email, enum_code: 'WORK' }] });
    }

    const contactData: AmoContactPayload = {
      name: name || 'Неизвестный',
      custom_fields_values: customFields,
    };

    try {
      if (existingId) {
        await lastValueFrom(
          this.httpService.patch(
            `${this.baseUrl}/api/v4/contacts`,
            [{ ...contactData, id: existingId }],
            {
              headers: { Authorization: `Bearer ${accessToken}` },
            },
          ),
        );
        this.logger.log(`Updated contact #${existingId} with name "${name}"`);
        return existingId;
      }

      const response = await lastValueFrom(
        this.httpService.post<{ _embedded: { contacts: Array<{ id: number }> } }>(
          `${this.baseUrl}/api/v4/contacts`,
          [contactData],
          { headers: { Authorization: `Bearer ${accessToken}` } },
        ),
      );
      return response.data._embedded.contacts[0].id;
    } catch (error) {
      this.logger.error('Failed to create/update contact', getAxiosErrorData(error));
      throw error;
    }
  }

  async handleCallback(data: { name: string; phone: string; productName?: string; productUrl?: string }) {
    if (!this.configService.get('AMOCRM_CLIENT_ID') || !this.token) {
      this.logger.warn('AmoCRM not configured or authenticated, skipping callback.');
      return;
    }

    try {
      const contactId = await this.createContact(data.name, data.phone, '');
      if (!contactId) return;

      const accessToken = await this.getAccessToken();
      const pipelineId = Number(this.configService.get('AMOCRM_PIPELINE_ID') || 0) || undefined;
      const statusId = Number(this.configService.get('AMOCRM_STATUS_ID')) || undefined;

      const leadName = data.productName
        ? `Консультация: ${data.productName} (${data.name || 'Неизвестный'})`
        : `Заявка на звонок: ${data.name || 'Неизвестный'}`;

      const payload: AmoLeadPayload[] = [
        {
          name: leadName,
          price: 0,
          pipeline_id: pipelineId,
          status_id: statusId,
          _embedded: {
            contacts: [{ id: contactId }],
            tags: [{ name: 'Консультация' }, { name: 'Сайт' }]
          },
        },
      ];

      const response = await lastValueFrom(
        this.httpService.post<{ _embedded: { leads: Array<{ id: number }> } }>(
          `${this.baseUrl}/api/v4/leads`,
          payload,
          { headers: { Authorization: `Bearer ${accessToken}` } },
        ),
      );

      const leadId = response.data._embedded.leads[0].id;
      this.logger.log(`Created amoCRM Lead #${leadId} for Callback Request`);

      const noteText = [
        `Заявка на бесплатную консультацию`,
        `Клиент: ${data.name || 'Неизвестный'}`,
        `Телефон: ${data.phone}`,
        data.productName ? `Товар: ${data.productName}` : '',
        data.productUrl ? `Ссылка: ${data.productUrl}` : '',
      ].filter(Boolean).join('\n');

      await this.addNote(leadId, noteText);

      return leadId;
    } catch (error) {
      this.logger.error('Error handling callback for AmoCRM', error);
      throw error;
    }
  }

  async createLead(
    order: AmoOrder,
    contactId: number,
    extraData?: AmoExtraData,
  ): Promise<number | undefined> {
    try {
      const accessToken = await this.getAccessToken();
      const pipelineId = Number(this.configService.get('AMOCRM_PIPELINE_ID') || 0) || undefined;
      const statusId = Number(this.configService.get('AMOCRM_STATUS_ID')) || undefined;

      const productNames = order.items
        ?.map((item) => `${item.product?.title} (x${item.quantity})`)
        .filter(Boolean)
        .join(', ');

      const fullAddress = this.buildAddress(extraData);
      const paymentMethod =
        PAYMENT_LABEL_MAP[extraData?.paymentMethod ?? ''] ??
        extraData?.paymentMethod ??
        'Не выбран';

      const customFieldsValues: AmoCustomFieldValue[] = [];
      const addField = (nameOrCode: string, value: string | number | undefined) => {
        if (!value) return;
        const fieldId = this.customFieldsMap.get(nameOrCode.toLowerCase());
        if (fieldId) customFieldsValues.push({ field_id: fieldId, values: [{ value }] });
      };

      addField('Адрес Доставки', fullAddress);
      addField('CITY', extraData?.city);
      addField('Комментарий', extraData?.comment);
      addField('Доставку оплачивает', 'Мы');
      addField('ORDERID', String(order.id));
      addField('PRODUCTS', productNames);

      const userName = order.user?.name ?? order.guestName ?? 'Гость';
      const leadName = productNames
        ? `Заказ #${order.id} (${userName}): ${productNames}`
        : `Заказ #${order.id} (${userName})`;

      const payload: AmoLeadPayload[] = [
        {
          name: leadName,
          price: Math.round(Number(order.total)),
          pipeline_id: pipelineId,
          status_id: statusId,
          custom_fields_values: customFieldsValues.length ? customFieldsValues : undefined,
          _embedded: {
            contacts: [{ id: contactId }],
            tags: [{ name: 'Новый заказ' }, { name: 'Сайт' }]
          },
        },
      ];

      this.logger.log({ payload }, 'Sending lead creation request to AmoCRM');

      const response = await lastValueFrom(
        this.httpService.post<{ _embedded: { leads: Array<{ id: number }> } }>(
          `${this.baseUrl}/api/v4/leads`,
          payload,
          { headers: { Authorization: `Bearer ${accessToken}` } },
        ),
      );
      const leadId = response.data._embedded.leads[0].id;
      this.logger.log(`Created amoCRM Lead #${leadId} for Order #${order.id}`);

      const noteText = [
        `Заказ #${order.id}`,
        `Товары: ${productNames}`,
        `Сумма: ${order.total}`,
        `Клиент: ${userName}`,
        `Телефон: ${order.user?.phone ?? order.guestPhone}`,
        `Email: ${order.user?.email ?? order.guestEmail}`,
        `Адрес: ${fullAddress}`,
        `Оплата: ${paymentMethod}`,
        `Комментарий: ${extraData?.comment ?? '-'}`,
        `Заполнить с менеджером: ${extraData?.fillWithManager ? 'Да' : 'Нет'}`,
      ].join('\n');

      await this.addNote(leadId, noteText);
      return leadId;
    } catch (error) {
      this.logger.error({ err: getAxiosErrorData(error) }, 'Failed to create lead');
    }
  }

  async addNote(entityId: number, text: string) {
    try {
      const accessToken = await this.getAccessToken();
      await lastValueFrom(
        this.httpService.post(
          `${this.baseUrl}/api/v4/leads/${entityId}/notes`,
          [{ note_type: 'common', params: { text } }],
          { headers: { Authorization: `Bearer ${accessToken}` } },
        ),
      );
    } catch (error) {
      this.logger.warn(`Failed to add note to lead ${entityId}`, (error as Error).message);
    }
  }

  async handleOrder(order: AmoOrder, extraData?: AmoExtraData): Promise<number | undefined> {
    if (!this.configService.get('AMOCRM_CLIENT_ID') || !this.token) {
      this.logger.warn('AmoCRM not configured or authenticated, skipping.');
      return;
    }

    if (this.customFieldsMap.size === 0) {
      await this.loadCustomFields();
    }

    try {
      const userName = order.user?.name ?? order.guestName ?? 'Гость';
      const userPhone = order.user?.phone ?? order.guestPhone ?? '';
      const userEmail = order.user?.email ?? order.guestEmail ?? '';

      const contactId = await this.createContact(userName, userPhone, userEmail);
      if (contactId) {
        return await this.createLead(order, contactId, extraData);
      }
    } catch (error) {
      this.logger.error('Error handling order for AmoCRM', error);
    }
  }

  private buildAddress(extra?: AmoExtraData): string {
    if (!extra) return '';
    if (extra.fillWithManager) return 'Заполнить с менеджером';
    if (extra.pickupPoint) return `Пункт выдачи: ${extra.pickupPoint}`;

    const parts = [extra.city];
    if (extra.street) parts.push(extra.street);
    if (extra.building) parts.push(`д. ${extra.building}`);
    if (extra.apartment) parts.push(`кв. ${extra.apartment}`);
    return parts.filter(Boolean).join(', ');
  }
}
