'use client';

import { Formik, Form, Field } from 'formik';
import { Send, CheckCircle } from 'lucide-react';
import React, { useState } from 'react';
import * as Yup from 'yup';
import { Button } from '@/components/ui/Button';
import { useBooking } from '@/context/BookingContext';

const validationSchema = Yup.object().shape({
    name: Yup.string().required('Введите имя'),
    phone: Yup.string().required('Введите телефон'),
    question: Yup.string().required('Напишите ваш вопрос'),
});

export const QuestionForm = () => {
    const [isSuccess, setIsSuccess] = useState(false);
    const { addBooking } = useBooking();

    return (
        <section id="question-form" className="py-12 lg:py-16 bg-black relative overflow-hidden text-white">
            { }
            <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
                <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] bg-primary rounded-full blur-[150px] -translate-y-1/2" />
                <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-blue-600 rounded-full blur-[120px] translate-y-1/3" />
            </div>

            <div className="container relative z-10">
                <div className="max-w-4xl mx-auto bg-[#0a0a0a]/5 backdrop-blur-xl border border-white/10 rounded-[40px] p-8 md:p-16 shadow-2xl">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center justify-center gap-2 mb-6 px-4 py-1.5 rounded-full bg-[#0a0a0a]/10 border border-white/5">
                            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                            <span className="text-white font-bold tracking-widest uppercase text-xs">Мы на связи</span>
                        </div>
                        <h2 className="text-3xl md:text-5xl font-bold font-heading mb-6">
                            Остались вопросы?
                        </h2>
                        <p className="text-gray-400 text-lg max-w-lg mx-auto">
                            Заполните форму, и наш менеджер свяжется с вами в течение 15 минут для консультации.
                        </p>
                    </div>

                    <Formik
                        initialValues={{ name: '', phone: '', question: '' }}
                        validationSchema={validationSchema}
                        onSubmit={(values, { setSubmitting, resetForm }) => {
                            addBooking({
                                name: values.name,
                                phone: values.phone,
                                serviceName: 'Вопрос: ' + values.question
                            });

                            setTimeout(() => {
                                setIsSuccess(true);
                                setSubmitting(false);
                                resetForm();
                                setTimeout(() => setIsSuccess(false), 5000);
                            }, 1500);
                        }}
                    >
                        {({ errors, touched, isSubmitting }) => (
                            <Form className="flex flex-col gap-6 max-w-lg mx-auto">
                                <div className="space-y-6">
                                    <div className="relative">
                                        <Field
                                            name="name"
                                            placeholder="Ваше имя"
                                            className={`w-full h-14 bg-[#0a0a0a]/5 border border-white/10 rounded-2xl px-6 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50 focus:bg-[#0a0a0a]/10 transition-all ${errors.name && touched.name ? 'border-error/50' : ''
                                                }`}
                                        />
                                        {errors.name && touched.name ? <div className="absolute right-4 top-1/2 -translate-y-1/2 text-error text-xs">{errors.name}</div> : null}
                                    </div>

                                    <div className="relative">
                                        <Field
                                            name="phone"
                                            placeholder="+375 (XX) XXX-XX-XX"
                                            className={`w-full h-14 bg-[#0a0a0a]/5 border border-white/10 rounded-2xl px-6 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50 focus:bg-[#0a0a0a]/10 transition-all ${errors.phone && touched.phone ? 'border-error/50' : ''
                                                }`}
                                        />
                                        {errors.phone && touched.phone ? <div className="absolute right-4 top-1/2 -translate-y-1/2 text-error text-xs">{errors.phone}</div> : null}
                                    </div>

                                    <div className="relative">
                                        <Field
                                            as="textarea"
                                            name="question"
                                            placeholder="Ваш вопрос..."
                                            rows={4}
                                            className={`w-full bg-[#0a0a0a]/5 border border-white/10 rounded-2xl p-6 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50 focus:bg-[#0a0a0a]/10 transition-all resize-none ${errors.question && touched.question ? 'border-error/50' : ''
                                                }`}
                                        />
                                        {errors.question && touched.question ? <div className="absolute right-4 top-6 text-error text-xs">{errors.question}</div> : null}
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    variant="primary"
                                    disabled={isSubmitting || isSuccess}
                                    isLoading={isSubmitting}
                                    className="h-14 w-full rounded-2xl shadow-lg shadow-primary/25 hover:shadow-primary/40 mt-4 text-base"
                                >
                                    {isSuccess ? (
                                        <>
                                            <CheckCircle size={20} />
                                            Спасибо за запись!
                                        </>
                                    ) : (
                                        <>
                                            Отправить вопрос <Send size={18} />
                                        </>
                                    )}
                                </Button>

                                <p className="text-center text-xs text-gray-500 mt-2">
                                    Нажимая кнопку, вы соглашаетесь с политикой конфиденциальности
                                </p>
                            </Form>
                        )}
                    </Formik>
                </div>
            </div>
        </section>
    );
};
