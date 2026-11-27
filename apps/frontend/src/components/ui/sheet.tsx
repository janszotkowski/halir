import { Dialog } from '@base-ui/react/dialog';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import type { ReactNode } from 'react';
import { SPRINGS, TWEENS } from '@config/motion';
import { cn } from '@lib/utils';

type SheetProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    children: ReactNode;
    className?: string;
};

/** Far enough or fast enough down, and the sheet closes; otherwise it springs back. */
const shouldDismiss = (info: PanInfo): boolean => info.offset.y > 140 || info.velocity.y > 600;

/**
 * A bottom sheet, the phone's dialog: it rises on the smooth spring, follows the finger when dragged by its handle and
 * closes when flung down. Esc and the backdrop close it too; focus stays inside while it is open.
 */
export const Sheet = (props: SheetProps) => {
    const drag = useDragControls();
    return (
        <Dialog.Root
            open={props.open}
            onOpenChange={props.onOpenChange}
        >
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
                        <Dialog.Popup
                            render={
                                <motion.div
                                    initial={{ y: '100%' }}
                                    animate={{ y: 0 }}
                                    exit={{ y: '100%', transition: TWEENS.slide }}
                                    transition={SPRINGS.smooth}
                                    drag={'y'}
                                    dragControls={drag}
                                    dragListener={false}
                                    dragConstraints={{ top: 0, bottom: 0 }}
                                    dragElastic={{ top: 0.05, bottom: 0.9 }}
                                    onDragEnd={(_event, info) => {
                                        if (shouldDismiss(info)) props.onOpenChange(false);
                                    }}
                                />
                            }
                            className={cn(
                                'fixed inset-x-0 bottom-0 z-50 flex max-h-[92svh] flex-col rounded-t-[32px] bg-card pb-[max(env(safe-area-inset-bottom),16px)] text-card-foreground shadow-lift outline-none',
                                props.className,
                            )}
                        >
                            <div
                                className={'flex cursor-grab touch-none justify-center pt-3 pb-2 active:cursor-grabbing'}
                                onPointerDown={(event) => drag.start(event)}
                            >
                                <span className={'h-1.5 w-10 rounded-full bg-muted-foreground/30'} />
                            </div>
                            <Dialog.Title className={'px-6 pb-2 text-[17px] font-semibold tracking-[-0.01em]'}>{props.title}</Dialog.Title>
                            <div className={'min-h-0 flex-1 overflow-y-auto px-6'}>{props.children}</div>
                        </Dialog.Popup>
                    </Dialog.Portal>
                )}
            </AnimatePresence>
        </Dialog.Root>
    );
};
