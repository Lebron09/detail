import { Injectable, Logger } from '@nestjs/common';
import puppeteer from 'puppeteer';

@Injectable()
export class ParserService {
  private readonly logger = new Logger(ParserService.name);

  private normalizeSpecKey(key: string): string {
    const lower = key
      .toLowerCase()
      .replace(/\u00A0/g, ' ')
      .replace(/\s+/g, ' ');

    if (lower === 'цвет' || lower === 'цвет корпуса' || lower === 'color') return 'color';

    if (
      (lower.includes('объем') && lower.includes('встроен') && lower.includes('памят')) ||
      lower === 'storage'
    )
      return 'storage';

    if (
      (lower.includes('объем') && lower.includes('оперативн') && lower.includes('памят')) ||
      lower === 'ram'
    )
      return 'ram';

    if (lower === 'производитель' || lower === 'brand' || lower === 'бренд') return 'brand';

    return key;
  }

  private decodeHtmlEntities(text: string): string {
    if (!text) return '';
    return text
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&nbsp;/g, ' ')
      .replace(/&#39;/g, "'");
  }

  async parseProduct(url: string) {
    this.logger.log(`Starting to parse product from: ${url}`);

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });

    try {
      const page = await browser.newPage();

      await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      );

      await page.setViewport({ width: 1920, height: 1080 });

      await page.setRequestInterception(true);
      page.on('request', (req) => {
        if (['image', 'font', 'stylesheet'].includes(req.resourceType())) {
          req.abort();
        } else {
          req.continue();
        }
      });

      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });

      try {
        await page.waitForSelector('h1.catalog-masthead__title', { timeout: 5000 });
      } catch (e) {
        this.logger.warn(`Title selector not found immediately for ${url}`);
      }

      const data = await page.evaluate(() => {
        const getText = (selector: string) =>
          document.querySelector(selector)?.textContent?.trim() || '';
        const getSrc = (selector: string) =>
          document.querySelector(selector)?.getAttribute('src') || '';

        let title = '';
        let cleanPrice = 0;
        let description = '';
        let mainImage = '';
        let images: string[] = [];
        const specs: Record<string, any> = {};

        const jsonLdScripts = document.querySelectorAll('script[type="application/ld+json"]');
        let foundProduct = false;

        jsonLdScripts.forEach((script) => {
          try {
            const json = JSON.parse(script.textContent || '[]');
            const items = Array.isArray(json) ? json : [json];

            items.forEach((item) => {
              if (item['@type'] === 'Product') {
                foundProduct = true;
                if (!title) title = item.name || '';
                if (!description) description = item.description || '';

                // Image
                if (!images.length && item.image) {
                  if (Array.isArray(item.image)) {
                    // Sometimes it's string[], sometimes object[]
                    images = item.image
                      .map((img: any) => {
                        if (typeof img === 'string') return img;
                        if (img && img.url) return img.url;
                        return null;
                      })
                      .filter(Boolean);
                    if (images.length > 0) mainImage = images[0];
                  } else if (typeof item.image === 'string') {
                    mainImage = item.image;
                    images = [mainImage];
                  } else if (item.image.url) {
                    mainImage = item.image.url;
                    images = [mainImage];
                  }
                }

                // Price
                if (!cleanPrice && item.offers) {
                  const offer = Array.isArray(item.offers) ? item.offers[0] : item.offers;
                  if (offer) {
                    if (offer.lowPrice) cleanPrice = parseFloat(offer.lowPrice);
                    else if (offer.price) cleanPrice = parseFloat(offer.price);
                  }
                }
              }

              if (item['@type'] === 'PropertyValue' && item.name && item.value) {
                specs[item.name] = item.value;
              }
            });
          } catch (e) {
            // ignore parse errors
          }
        });

        if (!title) {
          title = getText('h1.catalog-masthead__title');
        }

        if (!cleanPrice) {
          let priceText = getText(
            '.offers-description__price-group .offers-description__price-value',
          );
          if (!priceText) {
            priceText = getText('.product-aside__price--primary');
          }
          if (!priceText) {
            const priceEl = document.querySelector('[class*="price-value"]');
            if (priceEl) priceText = priceEl.textContent?.trim() || '';
          }
          if (!priceText) {
            const metaPrice = document.querySelector('meta[itemprop="price"]');
            if (metaPrice) priceText = metaPrice.getAttribute('content') || '';
          }
          if (!priceText) {
            const scriptContent = document.body.innerText;
            const priceMatch = scriptContent.match(/"price":\s*(\d+(\.\d+)?)/);
            if (priceMatch) priceText = priceMatch[1];
          }

          if (!priceText) {
            const priceEl = document.querySelector('.offers-description__price');
            if (priceEl) {
              const text = priceEl.textContent?.trim() || '';
              const match = text.match(/(\d+[\d\s]*[.,]?\d*)/);
              if (match) priceText = match[1];
            }
          }

          const cleanPriceString = priceText.replace(/[^0-9,.]/g, '').replace(',', '.');
          cleanPrice = parseFloat(cleanPriceString);
        }

        if (!description) {
          description = getText('.catalog-masthead__description');

          if (!description) {
            const specsText = getText('.product-specs__table tbody');
            if (specsText) description = specsText;
          }
        }

        // Image fallback
        if (!images.length || images.length <= 1) {
          // If only 1 image found via JSON-LD, try to get more from gallery
          // Try to get from Nuxt state first
          // @ts-expect-error — window.__NUXT__ is injected by Nuxt.js SSR and is not in standard types
          const nuxtState = window.__NUXT__;
          if (
            nuxtState &&
            nuxtState.data &&
            nuxtState.data[0] &&
            nuxtState.data[0].product &&
            nuxtState.data[0].product.images
          ) {
            const productImages = nuxtState.data[0].product.images;
            // Nuxt state images might be an object containing header and gallery
            if (Array.isArray(productImages)) {
              images = productImages
                .map((img) => (typeof img === 'string' ? img : img.url || img.src || ''))
                .filter(Boolean);
            } else if (productImages.gallery || productImages.header) {
              if (productImages.gallery && Array.isArray(productImages.gallery)) {
                images = productImages.gallery;
              } else if (productImages.header) {
                images = [productImages.header];
              }
            }
          }

          if (!images.length || images.length <= 1) {
            // Try extracting from the new gallery photos array if they exist in DOM
            const galleryThumbs = document.querySelectorAll('.product-gallery__item');
            const newImages: string[] = [];
            galleryThumbs.forEach((item) => {
              // the item can contain a video or an img
              const video = item.querySelector('video source');
              const iframe = item.querySelector('iframe');
              const img = item.querySelector('img');

              if (video && video.getAttribute('src')) {
                newImages.push(video.getAttribute('src')!);
              } else if (iframe && iframe.getAttribute('src')) {
                newImages.push(iframe.getAttribute('src')!);
              } else if (img && img.getAttribute('src')) {
                const src = img.getAttribute('src')!;
                // Often thumbnails on onliner have small sizes in the path like /200x200/
                // To get the big one, we can replace it with /800x800/ or /original/
                // But taking it as is is better if we don't know the exact size format
                // Onliner big image url usually is: //content2.onliner.by/catalog/device/main/c81c...
                newImages.push(src);
              }
            });
            if (newImages.length > 0) {
              images = newImages;
            } else {
              // Old fallback
              const galleryImg = document.querySelector('.product-gallery__thumb img');
              if (galleryImg) {
                images.push(galleryImg.getAttribute('src') || '');
              }
              if (!images.length) {
                images.push(
                  getSrc('.catalog-masthead__photo') || getSrc('img.catalog-masthead__photo'),
                );
              }
            }
          }
          images = images.filter(Boolean);
          if (images.length > 0) {
            mainImage = images[0];
          }
        }

        if (Object.keys(specs).length === 0) {
          const rows = document.querySelectorAll('table.product-specs__table tbody tr');
          rows.forEach((row) => {
            const label = row.querySelector('td:first-child')?.textContent?.trim();
            const value = row.querySelector('td:last-child')?.textContent?.trim();
            if (label && value) {
              // Simple key cleaning
              const key = label.replace(/:$/, '');
              // Store raw key
              specs[key] = value;
            }
          });
        }

        if (!description && Object.keys(specs).length > 0) {
          description = Object.entries(specs)
            .slice(0, 5)
            .map(([k, v]) => `${k}: ${v}`)
            .join(', ');
        }

        // @ts-expect-error — window.__NUXT__ is injected by Nuxt.js SSR and is not in standard types
        const nuxtState = window.__NUXT__;
        let variants: { type: string; value: string; url: string }[] = [];

        if (
          nuxtState &&
          nuxtState.data &&
          nuxtState.data[0] &&
          nuxtState.data[0].product &&
          nuxtState.data[0].product.configurations
        ) {
          const configs = nuxtState.data[0].product.configurations;
          variants = configs.map((config: any) => ({
            type: 'Configuration',
            value: config.fullName || config.microDescription,
            url: config.htmlUrl,
          }));
        } else {
          const variantRows = document.querySelectorAll('.offers-description-filter__row');

          variantRows.forEach((row) => {
            const label = row
              .querySelector('.offers-description-filter__label')
              ?.textContent?.trim();
            const controls = row.querySelectorAll('.offers-description-filter-control');

            controls.forEach((control) => {
              const link = control.querySelector('a');
              if (link && link.href) {
                let value = control.textContent?.trim();

                const img = control.querySelector('img');
                if (img && img.alt) {
                  value = img.alt;
                } else if ((control as HTMLElement).title) {
                  value = (control as HTMLElement).title;
                }

                if (value) {
                  variants.push({
                    type: label || 'Variant',
                    value: value,
                    url: link.href,
                  });
                }
              }
            });
          });
        }

        return {
          title,
          price: isNaN(cleanPrice) ? 0 : cleanPrice,
          image: mainImage,
          images: images.length > 0 ? images : [mainImage].filter(Boolean),
          specs,
          description,
          variants,
        };
      });

      if (data.description) {
        data.description = this.decodeHtmlEntities(data.description);

        if (
          data.description.includes('⚠️') ||
          data.description.includes('❗') ||
          data.description.startsWith('Описание')
        ) {
          data.description = data.description
            .replace(/Описание\s*[❗⚠️].*?(\.|\n|$)/g, '')
            .replace(/^Описание\s*/, '')
            .trim();
        }
      }

      const normalizedSpecs: Record<string, any> = {};
      for (const [key, value] of Object.entries(data.specs)) {
        const lowerKey = key.toLowerCase();
        const strValue = String(value);

        if (key.trim() === strValue.trim()) continue;

        if (
          lowerKey.startsWith('описание') ||
          key.includes('⚠️') ||
          key.includes('❗') ||
          key.includes('✅') ||
          lowerKey.length > 50 // Spec keys shouldn't be this long usually
        ) {
          continue;
        }

        const normalizedKey = this.normalizeSpecKey(key);
        normalizedSpecs[normalizedKey] = this.decodeHtmlEntities(strValue);
      }
      data.specs = normalizedSpecs;
      if (!data.specs['color']) {
        const colorMatch = data.title.match(/\(([^)]+)\)/);
        if (colorMatch) {
          const parts = colorMatch[1].split(',');
          data.specs['color'] = parts[0].trim();
        }
      }

      this.logger.log(`[${url}] Successfully parsed. Title: "${data.title}", Price: ${data.price}`);
      return data;
    } catch (error) {
      this.logger.error(`[${url}] FAILED to parse. Error: ${error.message}`);
      throw error;
    } finally {
      await browser.close();
    }
  }

  async parseCategory(url: string, limit: number = 20) {
    this.logger.log(`Parsing category: ${url} with limit ${limit}`);
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });

    const collectedLinks: string[] = [];
    let currentUrl: string | null = url;

    try {
      const page = await browser.newPage();
      await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      );

      await page.setRequestInterception(true);
      page.on('request', (req) => {
        if (['image', 'font', 'stylesheet'].includes(req.resourceType())) {
          req.abort();
        } else {
          req.continue();
        }
      });

      let pageNum = 1;
      while (collectedLinks.length < limit && currentUrl) {
        this.logger.log(`Navigating to ${currentUrl}`);
        await page.goto(currentUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });

        // Wait for product list
        try {
          await page.waitForSelector('.catalog-form__offers-unit', { timeout: 10000 });
        } catch (e) {
          this.logger.warn(`Product group selector not found for ${currentUrl}`);
        }

        const result = await page.evaluate(() => {
          const anchors = Array.from(
            document.querySelectorAll('.catalog-form__offers-unit .catalog-form__link'),
          );
          const links = anchors
            .map((a) => (a as HTMLAnchorElement).href.replace('/prices', ''))
            .filter((href) => !href.includes('forum.onliner.by') && !href.includes('/used'));

          // Pagination
          const nextButton = document.querySelector('.catalog-pagination__main');
          const hasNext = !!nextButton;

          return { links, hasNext };
        });

        let newLinksCount = 0;
        for (const link of result.links) {
          if (
            !collectedLinks.includes(link) &&
            link.startsWith('https://catalog.onliner.by/') &&
            !link.includes('/used') &&
            !link.includes('/reviews') &&
            !link.includes('forum.onliner.by')
          ) {
            collectedLinks.push(link);
            newLinksCount++;
          }
          if (collectedLinks.length >= limit) break;
        }

        this.logger.log(
          `Collected ${result.links.length} links from page. Total: ${collectedLinks.length}/${limit}`,
        );

        if (newLinksCount === 0) {
          this.logger.log(`No new links found on page. Stopping category parse.`);
          currentUrl = null;
          break;
        }

        if (collectedLinks.length >= limit) {
          currentUrl = null; // Stop loop
        } else if (result.hasNext) {
          pageNum++;
          const urlObj = new URL(url);
          urlObj.searchParams.set('page', pageNum.toString());
          currentUrl = urlObj.toString();

          await new Promise((r) => setTimeout(r, 2000));
        } else {
          currentUrl = null;
        }
      }

      this.logger.log(`Finished category parsing. Total links collected: ${collectedLinks.length}`);
      return { links: collectedLinks, nextPage: null };
    } catch (error) {
      this.logger.error(`[${url}] FAILED to parse category. Error: ${error.message}`);
      throw error;
    } finally {
      await browser.close();
    }
  }
}
