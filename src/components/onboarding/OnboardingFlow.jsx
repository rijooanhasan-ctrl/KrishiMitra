import React, { useState } from 'react';
import { StepPersonal } from './StepPersonal';
import { StepFarmProfile } from './StepFarmProfile';
import { StepCropStatus } from './StepCropStatus';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

export function OnboardingFlow({ onComplete, initialData = {} }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    state: '',
    district: '',
    phone: '',
    farmSize: '',
    sizeUnit: 'Hectares',
    irrigationType: '',
    location: null,
    soilType: '',
    soilDetails: null,
    isGrowingCrops: false,
    crops: [],
    plantingDate: '',
    inputProducts: '',
    ...initialData
  });
  const [errors, setErrors] = useState({});

  const updateFormData = (newData) => {
    setFormData((prev) => ({ ...prev, ...newData }));
    // Clear errors as user corrects them
    if (Object.keys(errors).length > 0) {
      const updatedErrors = { ...errors };
      Object.keys(newData).forEach((key) => {
        delete updatedErrors[key];
      });
      setErrors(updatedErrors);
    }
  };

  // Step validation logic before proceeding
  const validateStep = () => {
    const newErrors = {};

    if (step === 1) {
      if (!formData.name?.trim()) newErrors.name = 'Full Name is required.';
      if (!formData.state) newErrors.state = 'State selection is required.';
      if (!formData.district?.trim()) newErrors.district = 'District is required.';
      if (!formData.phone) {
        newErrors.phone = 'Phone number is required.';
      } else if (formData.phone.length !== 10) {
        newErrors.phone = 'Phone number must be exactly 10 digits.';
      }
    } else if (step === 2) {
      const sizeNum = parseFloat(formData.farmSize);
      if (!formData.farmSize || isNaN(sizeNum) || sizeNum <= 0) {
        newErrors.farmSize = 'Please enter a valid positive farm size.';
      }
      if (!formData.irrigationType) {
        newErrors.irrigationType = 'Please select your irrigation infrastructure.';
      }
    } else if (step === 3) {
      if (formData.isGrowingCrops && (!formData.crops || formData.crops.length === 0)) {
        newErrors.crops = 'Please select at least one crop currently grown.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      if (step < 3) {
        setStep((s) => s + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        // Form Complete! Submit Profile details to parent app state
        onComplete(formData);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => s - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderStepComponent = () => {
    switch (step) {
      case 1:
        return (
          <StepPersonal
            formData={formData}
            updateFormData={updateFormData}
            errors={errors}
          />
        );
      case 2:
        return (
          <StepFarmProfile
            formData={formData}
            updateFormData={updateFormData}
            errors={errors}
          />
        );
      case 3:
        return (
          <StepCropStatus
            formData={formData}
            updateFormData={updateFormData}
            errors={errors}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-md mx-auto py-6 px-4">
      {/* Visual Stepper / Progress Bar Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between relative mb-2">
          {/* Progress Bar Background Line */}
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-gray-200 z-0"></div>
          {/* Green Progress Fill Line */}
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-brand-leaf z-0 transition-all duration-300"
            style={{ width: `${((step - 1) / 2) * 100}%` }}
          ></div>

          {/* Stepper Node 1 */}
          <div className="z-10 flex flex-col items-center">
            <span
              className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-colors duration-200 ${
                step >= 1
                  ? 'bg-brand-forest text-white border-brand-forest'
                  : 'bg-white text-gray-500 border-gray-300'
              }`}
            >
              1
            </span>
            <span className="text-[10px] font-bold mt-1 text-brand-dark">Personal</span>
          </div>

          {/* Stepper Node 2 */}
          <div className="z-10 flex flex-col items-center">
            <span
              className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-colors duration-200 ${
                step >= 2
                  ? 'bg-brand-forest text-white border-brand-forest'
                  : 'bg-white text-gray-500 border-gray-300'
              }`}
            >
              2
            </span>
            <span className="text-[10px] font-bold mt-1 text-brand-dark">Farm Profile</span>
          </div>

          {/* Stepper Node 3 */}
          <div className="z-10 flex flex-col items-center">
            <span
              className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-colors duration-200 ${
                step >= 3
                  ? 'bg-brand-forest text-white border-brand-forest'
                  : 'bg-white text-gray-500 border-gray-300'
              }`}
            >
              3
            </span>
            <span className="text-[10px] font-bold mt-1 text-brand-dark">Crop Status</span>
          </div>
        </div>
      </div>

      {/* Main Form container with beautiful shadow card style */}
      <div className="bg-brand-cream border border-gray-200 rounded-xl p-5 md:p-6 shadow-sm mb-6">
        {renderStepComponent()}
      </div>

      {/* Navigation Buttons Row */}
      <div className="flex gap-4">
        {step > 1 && (
          <button
            type="button"
            className="flex-1 flex items-center justify-center gap-2 border-2 border-brand-forest text-brand-forest min-h-[48px] font-bold rounded-lg bg-white active:scale-95 transition"
            onClick={handleBack}
          >
            <ArrowLeft className="h-5 w-5" />
            Back
          </button>
        )}
        <button
          type="button"
          className="flex-grow flex items-center justify-center gap-2 bg-brand-forest text-white min-h-[48px] font-bold rounded-lg hover:bg-brand-leaf active:scale-95 transition"
          onClick={handleNext}
        >
          {step === 3 ? (
            <>
              Complete Registration
              <CheckCircle2 className="h-5 w-5" />
            </>
          ) : (
            <>
              Next Step
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
