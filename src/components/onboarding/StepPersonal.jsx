import React from 'react';
import { indiaDistricts } from '../../utils/indiaDistricts';

export function StepPersonal({ formData, updateFormData, errors }) {
  const statesList = [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
    // Union Territories
    'Andaman and Nicobar Islands',
    'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi',
    'Jammu and Kashmir',
    'Ladakh',
    'Lakshadweep',
    'Puducherry'
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-brand-forest">Step 1: Personal Details</h2>
        <p className="text-sm text-gray-600 mt-1">Please enter your basic information to configure localized weather and government schemes.</p>
      </div>

      <div className="space-y-4">
        {/* Name Field */}
        <div>
          <label htmlFor="farmerName" className="block text-sm font-semibold text-brand-dark mb-2">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            id="farmerName"
            type="text"
            className={`w-full min-h-[48px] px-4 py-3 rounded-lg border-2 text-brand-dark bg-white font-medium focus:outline-none focus:ring-2 focus:ring-brand-leaf transition ${
              errors.name ? 'border-red-500 bg-red-50' : 'border-gray-300'
            }`}
            placeholder="e.g. Ramesh Patel"
            value={formData.name || ''}
            onChange={(e) => updateFormData({ name: e.target.value })}
          />
          {errors.name && <p className="text-red-600 text-xs font-bold mt-1.5">{errors.name}</p>}
        </div>

        {/* State Selection */}
        <div>
          <label htmlFor="farmerState" className="block text-sm font-semibold text-brand-dark mb-2">
            State <span className="text-red-500">*</span>
          </label>
          <select
            id="farmerState"
            className={`w-full min-h-[48px] px-4 py-3 rounded-lg border-2 text-brand-dark bg-white font-medium focus:outline-none focus:ring-2 focus:ring-brand-leaf transition ${
              errors.state ? 'border-red-500 bg-red-50' : 'border-gray-300'
            }`}
            value={formData.state || ''}
            onChange={(e) => updateFormData({ state: e.target.value, district: '' })}
          >
            <option value="">-- Select Your State --</option>
            {statesList.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
          {errors.state && <p className="text-red-600 text-xs font-bold mt-1.5">{errors.state}</p>}
        </div>

        {/* District Field */}
        <div>
          <label htmlFor="farmerDistrict" className="block text-sm font-semibold text-brand-dark mb-2">
            District <span className="text-red-500">*</span>
          </label>
          <select
            id="farmerDistrict"
            className={`w-full min-h-[48px] px-4 py-3 rounded-lg border-2 text-brand-dark bg-white font-medium focus:outline-none focus:ring-2 focus:ring-brand-leaf transition ${
              errors.district ? 'border-red-500 bg-red-50' : 'border-gray-300'
            }`}
            value={formData.district || ''}
            onChange={(e) => updateFormData({ district: e.target.value })}
            disabled={!formData.state}
          >
            <option value="">-- Select Your District --</option>
            {formData.state && indiaDistricts[formData.state]?.map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>
          {errors.district && <p className="text-red-600 text-xs font-bold mt-1.5">{errors.district}</p>}
          {!formData.state && (
            <p className="text-gray-500 text-xs mt-1">Please select your State first.</p>
          )}
        </div>

        {/* Phone Number Field */}
        <div>
          <label htmlFor="farmerPhone" className="block text-sm font-semibold text-brand-dark mb-2">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-sm">
              +91
            </span>
            <input
              id="farmerPhone"
              type="tel"
              className={`w-full min-h-[48px] pl-14 pr-4 py-3 rounded-lg border-2 text-brand-dark bg-white font-medium focus:outline-none focus:ring-2 focus:ring-brand-leaf transition ${
                errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="9876543210"
              value={formData.phone || ''}
              onChange={(e) => updateFormData({ phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
            />
          </div>
          {errors.phone && <p className="text-red-600 text-xs font-bold mt-1.5">{errors.phone}</p>}
          <p className="text-gray-500 text-xs mt-1">10-digit mobile number for offline SMS alert options.</p>
        </div>
      </div>
    </div>
  );
}
