import { ButtonHTMLAttributes, ReactNode, memo } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none',
  {
    variants: {
      variant: {
        default: 'bg-primary-600 text-black hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600',
        destructive: 'bg-red-600 text-black hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600',
        outline: 'border border-primary-300 bg-transparent hover:bg-primary-50 dark:border-primary-700 dark:hover:bg-primary-900',
        secondary: 'bg-secondary-600 text-black hover:bg-secondary-700 dark:bg-secondary-500 dark:hover:bg-secondary-600',
        ghost: 'bg-transparent hover:bg-primary-100 dark:hover:bg-primary-900',
        link: 'bg-transparent underline-offset-4 hover:underline text-primary-700 hover:bg-transparent dark:text-primary-400',
      },
      size: {
        default: 'h-10 py-2 px-4',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-12 px-8 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  children: ReactNode;
  isLoading?: boolean;
}

// Définition du composant Button avec React.memo pour éviter les rendus inutiles
const Button = memo(function Button({
  className,
  children,
  variant,
  size,
  isLoading = false,
  disabled,
  ...props
}: ButtonProps) {
  // Pré-calculer la classe pour éviter les recalculs inutiles
  const buttonClass = cn(buttonVariants({ variant, size, className }));
  const isDisabled = disabled || isLoading;
  
  return (
    <button
      className={buttonClass}
      disabled={isDisabled}
      {...props}
    >
      {isLoading ? (
        <>
          <svg
            className="mr-2 h-4 w-4 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          Chargement...
        </>
      ) : (
        children
      )}
    </button>
  );
});

export default Button;