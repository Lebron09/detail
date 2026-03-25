'use client';

import { User, Phone, Car, Plus, Trash2, Save } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Vehicle } from '@/types';
import { useBooking } from '@/context/BookingContext';

const CAR_DATA: Record<string, string[]> = {
    'BMW': ['3 Series', '5 Series', 'X5', 'X6', 'X7', 'M5'],
    'Audi': ['A4', 'A6', 'Q5', 'Q7', 'Q8', 'RS6'],
    'Mercedes-Benz': ['C-Class', 'E-Class', 'S-Class', 'GLC', 'GLE', 'GLS'],
    'Toyota': ['Camry', 'Corolla', 'RAV4', 'Land Cruiser 300', 'Land Cruiser Prado'],
    'Volkswagen': ['Polo', 'Golf', 'Passat', 'Tiguan', 'Touareg'],
    'Porsche': ['Macan', 'Cayenne', 'Panamera', '911', 'Taycan'],
    'Lexus': ['NX', 'RX', 'GX', 'LX', 'ES'],
    'Geely': ['Coolray', 'Atlas Pro', 'Tugella', 'Monjaro', 'Emgrand'],
};

const YEARS = Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i);

export default function ProfilePage() {
    const { user, updateProfile } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const { bookings } = useBooking(); // Added bookings
    
    // Form state for user
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');

    // Form state for car
    const [isAddingCar, setIsAddingCar] = useState(false);
    const [newCarBrand, setNewCarBrand] = useState('');
    const [newCarModel, setNewCarModel] = useState('');
    const [newCarYear, setNewCarYear] = useState('');

    useEffect(() => {
        const fetchUserData = async () => {
            // Getting the latest booking to check if we can populate profile from it
            const latestBooking = bookings && bookings.length > 0 ? bookings[0] : null;
            
            // If user has data, use it. If not, and there is a booking, update the user with booking data implicitly or just show it.
            const newName = user?.name || latestBooking?.name || '';
            const newPhone = user?.phone || latestBooking?.phone || '';
            
            setName(newName);
            setPhone(newPhone);
            
            // Fix context not being updated correctly on first submit
            // Avoid calling updateProfile if it's already set to prevent infinite loop
            if (user && ((!user.name && newName) || (!user.phone && newPhone))) {
                 await updateProfile({ name: newName, phone: newPhone });
            }
        };

        fetchUserData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.name, user?.phone, bookings]);

    const handleSaveProfile = async () => {
        await updateProfile({ name, phone });
        setIsEditing(false);
    };

    const handleAddCar = async () => {
        if (!newCarBrand || !newCarModel || !newCarYear) return;

        const newVehicle: Vehicle = {
            id: Math.random().toString(36).substr(2, 9),
            brand: newCarBrand,
            model: newCarModel,
            year: parseInt(newCarYear, 10),
        };

        const currentVehicles = user?.vehicles || [];
        await updateProfile({ vehicles: [...currentVehicles, newVehicle] });
        
        setNewCarBrand('');
        setNewCarModel('');
        setNewCarYear('');
        setIsAddingCar(false);
    };

    const handleRemoveCar = async (id: string) => {
        const currentVehicles = user?.vehicles || [];
        await updateProfile({ vehicles: currentVehicles.filter(v => v.id !== id) });
    };

    const availableModels = newCarBrand ? CAR_DATA[newCarBrand] || [] : [];

    return (
        <div className="flex flex-col gap-8 max-w-4xl">
            <div>
                <h1 className="text-3xl font-black font-heading text-white mb-2">Личные данные</h1>
                <p className="text-gray-500">Управляйте вашей персональной информацией и автомобилями.</p>
            </div>

            {/* Блок личных данных */}
            <div className="bg-[#111111] p-6 sm:p-8 rounded-[24px] border border-zinc-800 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <User className="text-primary" size={24} />
                        Основная информация
                    </h2>
                    {!isEditing && (
                        <button 
                            onClick={() => setIsEditing(true)}
                            className="text-sm text-primary font-semibold hover:underline"
                        >
                            Редактировать
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Имя</label>
                        {isEditing ? (
                            <input 
                                type="text" 
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="w-full bg-[#0a0a0a] border border-zinc-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                            />
                        ) : (
                            <div className="text-white font-medium text-lg px-4 py-3 bg-[#0a0a0a] rounded-xl border border-zinc-800/50">
                                {name || 'Не указано'}
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Телефон</label>
                        {isEditing ? (
                            <input 
                                type="tel" 
                                value={phone}
                                onChange={e => setPhone(e.target.value)}
                                className="w-full bg-[#0a0a0a] border border-zinc-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                                placeholder="+375 (XX) XXX-XX-XX"
                            />
                        ) : (
                            <div className="text-white font-medium text-lg px-4 py-3 bg-[#0a0a0a] rounded-xl border border-zinc-800/50">
                                {phone || 'Не указано'}
                            </div>
                        )}
                    </div>
                </div>

                {isEditing && (
                    <div className="mt-6 flex justify-end">
                        <button 
                            onClick={handleSaveProfile}
                            className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-hover transition-colors"
                        >
                            <Save size={18} />
                            Сохранить
                        </button>
                    </div>
                )}
            </div>

            {/* Блок автомобилей */}
            <div className="bg-[#111111] p-6 sm:p-8 rounded-[24px] border border-zinc-800 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Car className="text-primary" size={24} />
                        Мои автомобили
                    </h2>
                    {!isAddingCar && (
                        <button 
                            onClick={() => setIsAddingCar(true)}
                            className="flex items-center gap-1 text-sm text-primary font-semibold hover:text-primary-hover transition-colors bg-primary/10 px-3 py-1.5 rounded-lg"
                        >
                            <Plus size={16} />
                            Добавить
                        </button>
                    )}
                </div>

                <div className="space-y-4">
                    {user?.vehicles && user.vehicles.length > 0 ? (
                        user.vehicles.map(car => (
                            <div key={car.id} className="flex items-center justify-between p-4 rounded-xl bg-[#0a0a0a] border border-zinc-800">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-zinc-900 rounded-lg flex items-center justify-center text-gray-400">
                                        <Car size={24} />
                                    </div>
                                    <div>
                                        <div className="text-white font-bold text-lg">{car.brand} {car.model}</div>
                                        <div className="text-gray-500 text-sm">{car.year} год выпуска</div>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => handleRemoveCar(car.id)}
                                    className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                    title="Удалить"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        ))
                    ) : (
                        !isAddingCar && (
                            <div className="text-center py-8 text-gray-500">
                                У вас пока не добавлено ни одного автомобиля.
                            </div>
                        )
                    )}

                    {isAddingCar && (
                        <div className="p-5 rounded-xl bg-[#0a0a0a] border border-primary/30 mt-4">
                            <h3 className="text-white font-bold mb-4">Новый автомобиль</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Марка</label>
                                    <select 
                                        value={newCarBrand}
                                        onChange={e => {
                                            setNewCarBrand(e.target.value);
                                            setNewCarModel(''); // reset model when brand changes
                                        }}
                                        className="w-full bg-[#111111] border border-zinc-800 text-white rounded-lg px-3 py-2.5 focus:outline-none focus:border-primary"
                                    >
                                        <option value="">Выберите марку</option>
                                        {Object.keys(CAR_DATA).map(brand => (
                                            <option key={brand} value={brand}>{brand}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Модель</label>
                                    <select 
                                        value={newCarModel}
                                        onChange={e => setNewCarModel(e.target.value)}
                                        disabled={!newCarBrand}
                                        className="w-full bg-[#111111] border border-zinc-800 text-white rounded-lg px-3 py-2.5 focus:outline-none focus:border-primary disabled:opacity-50"
                                    >
                                        <option value="">Выберите модель</option>
                                        {availableModels.map(model => (
                                            <option key={model} value={model}>{model}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Год выпуска</label>
                                    <select 
                                        value={newCarYear}
                                        onChange={e => setNewCarYear(e.target.value)}
                                        className="w-full bg-[#111111] border border-zinc-800 text-white rounded-lg px-3 py-2.5 focus:outline-none focus:border-primary"
                                    >
                                        <option value="">Выберите год</option>
                                        {YEARS.map(year => (
                                            <option key={year} value={year}>{year}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-3 justify-end">
                                <button 
                                    onClick={() => setIsAddingCar(false)}
                                    className="px-4 py-2 rounded-lg text-gray-400 hover:bg-zinc-800 transition-colors font-medium"
                                >
                                    Отмена
                                </button>
                                <button 
                                    onClick={handleAddCar}
                                    disabled={!newCarBrand || !newCarModel || !newCarYear}
                                    className="px-4 py-2 rounded-lg bg-primary text-white font-bold hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Сохранить
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
