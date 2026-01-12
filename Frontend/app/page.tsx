"use client";

import Header from "@/components/Header";
import ParticleBackground from "@/components/ParticleBackground";
import ScrollReveal from "@/components/ScrollReveal";
import Link from "next/link";
import { motion } from "framer-motion";
import styles from "./page.module.css";

export default function Home() {
    return (
        <>
            <ParticleBackground />
            <Header />

            <main className={styles.main}>
                {/* Hero Section */}
                <section className={styles.hero}>
                    <div className={styles.heroContent}>
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: [0.25, 0.4, 0.25, 1] }}
                        >
                            <h1 className={styles.heroTitle}>
                                AI that shows its
                                <br />
                                <span className={styles.heroAccent}>thinking</span>
                            </h1>
                        </motion.div>

                        <motion.p
                            className={styles.heroSubtitle}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2, ease: [0.25, 0.4, 0.25, 1] }}
                        >
                            Watch the reasoning process unfold in real-time.
                            Understand how AI reaches its conclusions.
                        </motion.p>

                        <motion.div
                            className={styles.heroCta}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.4, ease: [0.25, 0.4, 0.25, 1] }}
                        >
                            <Link href="/signup" className={styles.primaryButton}>
                                Start for free
                            </Link>
                            <Link href="/login" className={styles.secondaryButton}>
                                Sign in
                            </Link>
                        </motion.div>
                    </div>
                </section>

                {/* How it Works */}
                <section className={styles.section}>
                    <ScrollReveal>
                        <h2 className={styles.sectionTitle}>How Cortex works</h2>
                    </ScrollReveal>

                    <div className={styles.steps}>
                        <ScrollReveal delay={0.1}>
                            <div className={styles.step}>
                                <div className={styles.stepNumber}>01</div>
                                <h3 className={styles.stepTitle}>Ask anything</h3>
                                <p className={styles.stepDescription}>
                                    Send your question or task to Cortex just like any AI assistant.
                                </p>
                            </div>
                        </ScrollReveal>

                        <ScrollReveal delay={0.2}>
                            <div className={styles.step}>
                                <div className={styles.stepNumber}>02</div>
                                <h3 className={styles.stepTitle}>See the thinking</h3>
                                <p className={styles.stepDescription}>
                                    Watch as the AI breaks down your request and reasons through it step by step.
                                </p>
                            </div>
                        </ScrollReveal>

                        <ScrollReveal delay={0.3}>
                            <div className={styles.step}>
                                <div className={styles.stepNumber}>03</div>
                                <h3 className={styles.stepTitle}>Get your answer</h3>
                                <p className={styles.stepDescription}>
                                    Receive a well-reasoned response you can trust and verify.
                                </p>
                            </div>
                        </ScrollReveal>
                    </div>
                </section>

                {/* Features */}
                <section className={styles.section}>
                    <ScrollReveal>
                        <h2 className={styles.sectionTitle}>Built for clarity</h2>
                    </ScrollReveal>

                    <div className={styles.features}>
                        <ScrollReveal delay={0.1}>
                            <div className={styles.feature}>
                                <div className={styles.featureIcon}>
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>
                                </div>
                                <h3 className={styles.featureTitle}>Transparent reasoning</h3>
                                <p className={styles.featureDescription}>
                                    Every response includes the complete thought process, visible and expandable.
                                </p>
                            </div>
                        </ScrollReveal>

                        <ScrollReveal delay={0.2}>
                            <div className={styles.feature}>
                                <div className={styles.featureIcon}>
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                                    </svg>
                                </div>
                                <h3 className={styles.featureTitle}>Real-time streaming</h3>
                                <p className={styles.featureDescription}>
                                    See responses as they generate, no waiting for complete outputs.
                                </p>
                            </div>
                        </ScrollReveal>

                        <ScrollReveal delay={0.3}>
                            <div className={styles.feature}>
                                <div className={styles.featureIcon}>
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                    </svg>
                                </div>
                                <h3 className={styles.featureTitle}>Verify conclusions</h3>
                                <p className={styles.featureDescription}>
                                    Check the logic yourself and catch potential hallucinations early.
                                </p>
                            </div>
                        </ScrollReveal>
                    </div>
                </section>

                {/* CTA */}
                <section className={styles.ctaSection}>
                    <ScrollReveal>
                        <div className={styles.ctaContent}>
                            <h2 className={styles.ctaTitle}>Ready to see AI think?</h2>
                            <p className={styles.ctaSubtitle}>
                                Start using Cortex today. Free to begin.
                            </p>
                            <Link href="/signup" className={styles.primaryButton}>
                                Get started
                            </Link>
                        </div>
                    </ScrollReveal>
                </section>

                {/* Footer */}
                <footer className={styles.footer}>
                    <div className={styles.footerContent}>
                        <p className={styles.footerText}>Cortex</p>
                        <p className={styles.footerCopyright}>Built with transparency in mind</p>
                    </div>
                </footer>
            </main>
        </>
    );
}
