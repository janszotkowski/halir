import { Monitor, Moon, Sun } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SegmentedControl, type SegmentedOption } from '@components/ui/segmented-control';
import { SPRINGS, TWEENS } from '@config/motion';
import { cn } from '@lib/utils';
import { setThemePreference, THEME_PREFERENCES, useThemePreference, type ThemePreference } from '@lib/theme';

const OPTIONS: readonly SegmentedOption<ThemePreference>[] = [
    { value: 'system', label: 'System theme', icon: Monitor, iconOnly: true },
    { value: 'light', label: 'Light theme', icon: Sun, iconOnly: true },
    { value: 'dark', label: 'Dark theme', icon: Moon, iconOnly: true },
];

const ICONS = { system: Monitor, light: Sun, dark: Moon } as const;

type ThemeSwitchProps = { variant?: 'segmented' | 'button'; className?: string };

/** System / light / dark, remembered in localStorage. As a single button (the phone's tab bar) it cycles, the icon spinning over. */
export const ThemeSwitch = (props: ThemeSwitchProps) => {
    const theme = useThemePreference();
    if (props.variant !== 'button') {
        return (
            <SegmentedControl
                aria-label={'Theme'}
                options={OPTIONS}
                value={theme}
                onValueChange={setThemePreference}
                tone={'compact'}
            />
        );
    }
    const next = THEME_PREFERENCES[(THEME_PREFERENCES.indexOf(theme) + 1) % THEME_PREFERENCES.length] ?? 'system';
    const Icon = ICONS[theme];
    return (
        <button
            type={'button'}
            aria-label={`Theme: ${theme}. Switch to ${next}`}
            onClick={() => setThemePreference(next)}
            className={cn(
                'relative flex size-12 items-center justify-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
                props.className,
            )}
        >
            <AnimatePresence
                initial={false}
                mode={'popLayout'}
            >
                <motion.span
                    key={theme}
                    initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 90, scale: 0.4, opacity: 0, transition: TWEENS.exit }}
                    transition={SPRINGS.bouncy}
                >
                    <Icon className={'size-5'} />
                </motion.span>
            </AnimatePresence>
        </button>
    );
};
