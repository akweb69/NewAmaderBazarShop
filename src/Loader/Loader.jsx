import { motion } from 'framer-motion';

const Loader = () => {
    // Corporate Color Palette
    const colors = {
        primary: '#059669',   // Emerald 600 (Professional Green)
        track: '#ecfdf5',     // Emerald 50 (Subtle Green Tint)
        textMain: '#27272a',  // Zinc 800 (Dark Grey for Brand)
        textSub: '#a1a1aa',   // Zinc 400 (Muted Grey for Status)
    };

    return (
        <div className="fixed inset-0 z-[9999] bg-white flex flex-col items-center justify-center gap-12 overflow-hidden select-none">

            {/* ── Visual Brand Container ── */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center gap-6"
            >
                {/* Non-Circular Loader: Vertical Pulse Bars */}
                <div className="flex items-center gap-1.5 h-6">
                    {[0, 1, 2].map((index) => (
                        <motion.div
                            key={index}
                            className="w-[3px] h-full rounded-full"
                            style={{ backgroundColor: colors.primary }}
                            animate={{
                                scaleY: [0.4, 1, 0.4],
                            }}
                            transition={{
                                duration: 1.2,
                                repeat: Infinity,
                                ease: "easeInOut",
                                delay: index * 0.2,
                            }}
                        />
                    ))}
                </div>

                {/* Brand Name */}
                <h1
                    className="text-[11px] font-semibold uppercase tracking-[0.3em]"
                    style={{ color: colors.textMain }}
                >
                    AmaderBazarShop
                </h1>
            </motion.div>



        </div>
    );
};

export default Loader;