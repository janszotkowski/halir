import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@lib/utils';

const buttonVariants = cva(
    "group/button relative inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap transition-[transform,background-color,color,box-shadow,border-color] duration-150 ease-out outline-none select-none after:absolute after:top-1/2 after:left-1/2 after:size-[max(100%,44px)] after:-translate-x-1/2 after:-translate-y-1/2 after:content-[''] focus-visible:ring-[3px] focus-visible:ring-ring/60 active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    {
        variants: {
            variant: {
                /** The main action: ink on light, paper on dark. */
                primary: 'bg-primary text-primary-foreground shadow-soft hover:opacity-90',
                /** The warm accent, for the one action a screen is about. */
                ember: 'bg-linear-to-b from-ember-400 to-ember-600 text-white shadow-ember hover:brightness-110',
                secondary: 'bg-card text-foreground shadow-soft hover:bg-accent',
                outline: 'border border-border bg-transparent text-foreground hover:bg-accent',
                ghost: 'text-muted-foreground hover:bg-accent hover:text-foreground',
                /** Over the ember surface. */
                glass: 'glass text-white hover:bg-white/20',
                /** White pill over a colourful surface (Learn more, Next). */
                light: 'bg-white text-neutral-950 shadow-soft hover:bg-white/90',
            },
            size: {
                lg: 'h-14 gap-2.5 px-7 text-[15px]',
                default: 'h-12 gap-2 px-5 text-[15px]',
                sm: 'h-10 gap-1.5 px-4 text-[14px]',
                xs: 'h-8 gap-1.5 px-3 text-[13px] [&_svg:not([class*=size-])]:size-3.5',
                icon: 'size-12',
                'icon-sm': 'size-10',
            },
        },
        defaultVariants: {
            variant: 'secondary',
            size: 'default',
        },
    },
);

const Button = (props: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) => {
    // The rest is forwarded to the primitive, so it is split off here rather than in the parameter list.
    const { className, variant = 'secondary', size = 'default', ...rest } = props;

    return (
        <ButtonPrimitive
            data-slot={'button'}
            className={cn(buttonVariants({ variant, size, className }))}
            {...rest}
        />
    );
};

export { Button, buttonVariants };
