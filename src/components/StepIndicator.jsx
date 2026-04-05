import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import './StepIndicator.css';

const steps = [
  { key: 'landing', label: 'Home' },
  { key: 'connect', label: 'Connect' },
  { key: 'select', label: 'Select' },
  { key: 'migrate', label: 'Migrate' },
  { key: 'complete', label: 'Complete' },
];

export default function StepIndicator({ currentStep }) {
  const currentIndex = steps.findIndex(s => s.key === currentStep);

  if (currentStep === 'landing') return null;

  return (
    <div className="step-indicator">
      <div className="step-indicator__inner">
        {steps.filter(s => s.key !== 'landing').map((step, i) => {
          const stepIndex = i + 1;
          const isActive = stepIndex === currentIndex;
          const isCompleted = stepIndex < currentIndex;

          return (
            <div key={step.key} className="step-indicator__item">
              {i > 0 && (
                <div className={`step-indicator__line ${isCompleted || isActive ? 'step-indicator__line--active' : ''}`} />
              )}
              <div className={`step-indicator__dot ${isActive ? 'step-indicator__dot--active' : ''} ${isCompleted ? 'step-indicator__dot--completed' : ''}`}>
                {isCompleted ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  <span className="step-indicator__number">{stepIndex}</span>
                )}
              </div>
              <span className={`step-indicator__label ${isActive ? 'step-indicator__label--active' : ''} ${isCompleted ? 'step-indicator__label--completed' : ''}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
