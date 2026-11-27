import { CATEGORIES, type CategoryId } from '@components/finance/mock';
import { cn } from '@lib/utils';

type CategoryIconProps = { category: CategoryId; size?: 'md' | 'lg'; className?: string };

/** The round tinted chip with a category's icon, the leading element of every transaction row. */
export const CategoryIcon = (props: CategoryIconProps) => {
    const category = CATEGORIES[props.category];
    return (
        <span className={cn('flex shrink-0 items-center justify-center rounded-full', props.size === 'lg' ? 'size-14' : 'size-11', category.chip, props.className)}>
            <category.icon
                aria-hidden={true}
                className={props.size === 'lg' ? 'size-6' : 'size-[18px]'}
            />
        </span>
    );
};
