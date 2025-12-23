import React from 'react';
import { CreditCard, Smartphone, Building2, Copy, Check } from 'lucide-react';
import { useState } from 'react';

const PaymentInfo = () => {
    const [copied, setCopied] = useState('');

    const handleCopy = (text, label) => {
        navigator.clipboard.writeText(text);
        setCopied(label);
        setTimeout(() => setCopied(''), 2000);
    };

    const paymentMethods = [
        {
            id: 'jazzcash',
            title: 'JazzCash',
            icon: Smartphone,
            color: 'bg-red-50 text-red-600',
            account: '0300-1234567',
            name: 'HealthSync Services'
        },
        {
            id: 'easypaisa',
            title: 'EasyPaisa',
            icon: Smartphone,
            color: 'bg-green-50 text-green-600',
            account: '0311-7654321',
            name: 'HealthSync Services'
        },
        {
            id: 'bank',
            title: 'Bank Transfer',
            icon: Building2,
            color: 'bg-blue-50 text-blue-600',
            account: 'PK92 1234 5678 9012 3456',
            name: 'HealthSync Healthcare PVT'
        }
    ];

    return (
        <div className="bg-slate-50 rounded-3xl p-6 border border-slate-200 mt-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary-600" />
                Payment Instructions
            </h3>
            <p className="text-sm text-slate-500 mb-6">
                Please transfer the consultation fee to any of the following accounts and share the screenshot/transaction ID with the doctor.
            </p>

            <div className="space-y-4">
                {paymentMethods.map((method) => (
                    <div key={method.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between group">
                        <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${method.color}`}>
                                <method.icon className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{method.title}</p>
                                <p className="text-sm font-bold text-slate-900">{method.account}</p>
                                <p className="text-[10px] text-slate-500">{method.name}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => handleCopy(method.account, method.id)}
                            className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
                        >
                            {copied === method.id ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                        </button>
                    </div>
                ))}
            </div>

            <div className="mt-6 p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3">
                <div className="text-amber-600 font-bold text-lg">!</div>
                <p className="text-xs text-amber-700 leading-relaxed">
                    <strong>Note:</strong> Your appointment will remain 'Pending' until the payment is verified by our team or the doctor.
                </p>
            </div>
        </div>
    );
};

export default PaymentInfo;
