import { Dialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import { AnimatePresence, motion, type TargetAndTransition } from 'motion/react';
import { useRef, useState, type ReactElement, type ReactNode } from 'react';
import { POPUP_SURFACE } from '@components/ui/popup';
import { SPRINGS, TWEENS } from '@config/motion';
import { cn } from '@lib/utils';

/** Where the dialog's top edge sits: 14 % down the viewport. */
const TOP = 0.14;

/** The closed state: shrunk onto the trigger's centre, or just small in place when opened without one (a shortcut). */
const collapsedOnto = (origin: DOMRect | null): TargetAndTransition => {
    if (origin === null) return { opacity: 0, scale: 0.92, x: 0, y: 0 };
    return {
        opacity: 0,
        scale: 0.12,
        x: origin.left + origin.width / 2 - window.innerWidth / 2,
        y: origin.top + origin.height / 2 - window.innerHeight * TOP,
    };
};

type GrowDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    /** The button that opens it; the dialog grows out of it and shrinks back into it. */
    trigger?: ReactElement;
    /** Where it grows from when opened from outside (a button elsewhere); `null` grows in place. Overrides the trigger. */
    origin?: DOMRect | null;
    children: ReactNode;
    footer?: ReactNode;
    className?: string;
};

/**
 * A modal dialog that grows out of the button that opened it (scale and position on springs, the scale overshooting a
 * little) and shrinks back into it on close. Esc, the backdrop and the close button dismiss it.
 */
export const GrowDialog = (props: GrowDialogProps) => {
    const triggerRef = useRef<HTMLButtonElement>(null);
    const popupRef = useRef<HTMLDivElement>(null);
    const [triggerOrigin, setOrigin] = useState<DOMRect | null>(null);
    const origin = props.origin === undefined ? triggerOrigin : props.origin;

    const onOpenChange = (open: boolean) => {
        if (open) setOrigin(triggerRef.current?.getBoundingClientRect() ?? null);
        props.onOpenChange(open);
    };

    return (
        <Dialog.Root
            open={props.open}
            onOpenChange={onOpenChange}
        >
            {props.trigger !== undefined && (
                <Dialog.Trigger
                    ref={triggerRef}
                    render={props.trigger}
                />
            )}
            <AnimatePresence>
                {props.open && (
                    <Dialog.Portal keepMounted>
                        <Dialog.Backdrop
                            render={
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={TWEENS.fade}
                                />
                            }
                            className={'fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]'}
                        />
                        <Dialog.Viewport className={'fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]'}>
                            <Dialog.Popup
                                ref={popupRef}
                                // Straight into the first field, not the close button that comes first in the DOM.
                                initialFocus={() => popupRef.current?.querySelector<HTMLElement>('input, textarea, select') ?? true}
                                render={
                                    <motion.div
                                        initial={collapsedOnto(origin)}
                                        animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                                        exit={{ ...collapsedOnto(origin), transition: { ...SPRINGS.snappy, opacity: { ...TWEENS.exit, delay: 0.05 } } }}
                                        transition={{ ...SPRINGS.snappy, scale: SPRINGS.bouncy, opacity: TWEENS.exit }}
                                    />
                                }
                                className={cn('w-full max-w-xl origin-top', POPUP_SURFACE, props.className)}
                            >
                                <div className={'flex h-14 items-center justify-between pr-3 pl-6'}>
                                    <Dialog.Title className={'text-[17px] font-semibold tracking-[-0.01em]'}>{props.title}</Dialog.Title>
                                    <Dialog.Close
                                        aria-label={'Close'}
                                        className={
                                            'flex size-9 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'
                                        }
                                    >
                                        <X className={'size-4'} />
                                    </Dialog.Close>
                                </div>
                                <div className={'px-6 pb-6'}>{props.children}</div>
                                {props.footer !== undefined && <div className={'flex items-center justify-end gap-2 px-6 pb-6'}>{props.footer}</div>}
                            </Dialog.Popup>
                        </Dialog.Viewport>
                    </Dialog.Portal>
                )}
            </AnimatePresence>
        </Dialog.Root>
    );
};
