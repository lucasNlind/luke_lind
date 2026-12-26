import { useEffect, useRef, useState } from "react";
import { Box, ButtonBase, Chip, Divider, Typography } from "@mui/material";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import {
    DESIGN_CASE_STUDIES,
    DesignBlock,
    DesignCaseStudy,
    Specimen,
    Swatch,
} from "../data/design";

// Scroll the page's content area back to the top, e.g. when opening or leaving a case study.
const scrollContentToTop = (element: HTMLElement | null) => {
    let node = element?.parentElement ?? null;
    while (node && getComputedStyle(node).overflowY !== 'auto') node = node.parentElement;
    if (node) node.scrollTop = 0;
};

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
    <Typography
        variant='subtitle1'
        color='text.secondary'
        sx={{ textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '0.75rem' }}
    >
        {children}
    </Typography>
);

const Cover = ({ study, size }: { study: DesignCaseStudy; size: 'small' | 'large' }) => (
    <Box
        sx={{
            flexShrink: 0,
            width: size === 'small' ? '5.5rem' : '100%',
            height: size === 'small' ? '5.5rem' : '11rem',
            borderRadius: '8px',
            bgcolor: study.cover.background,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        }}
    >
        <Box
            component='img'
            src={study.cover.image}
            alt={study.cover.alt}
            sx={{ height: `${(size === 'small' ? 3.5 : 7) * (study.cover.logoScale ?? 1)}rem`, width: 'auto' }}
        />
    </Box>
);

// ---- Index ----

const CaseStudyCard = ({ study, onOpen }: { study: DesignCaseStudy; onOpen: () => void }) => {
    return (
        <ButtonBase
            onClick={onOpen}
            aria-label={`Read the ${study.title} case study`}
            sx={{
                display: 'flex',
                alignItems: 'flex-start',
                borderTop: '1px solid',
                borderColor: 'divider',
                justifyContent: 'flex-start',
                gap: '1.25rem',
                width: '100%',
                p: '1rem',
                m: '0 -1rem',
                boxSizing: 'content-box',
                textAlign: 'left',
                borderRadius: '12px',
                '& .case-study-arrow': { transition: 'transform 0.2s ease, opacity 0.2s ease', opacity: 0.4 },
                '&:hover, &.Mui-focusVisible': {
                    '& .case-study-arrow': { transform: 'translate(2px, -2px)', opacity: 1 },
                },
            }}
        >
            <Cover study={study} size='small' />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Typography variant='body1' sx={{ fontWeight: 600 }}>{study.title}</Typography>
                    <ArrowUpRight className='case-study-arrow' size={16} aria-hidden='true' />
                </Box>
                <Eyebrow>{study.meta}</Eyebrow>
            </Box>
        </ButtonBase>
    );
};

// ---- Detail page blocks ----

const swatchColors = (swatch: Swatch) =>
    typeof swatch.value === 'string' ? [swatch.value] : [swatch.value.light, swatch.value.dark];

const SwatchGrid = ({ swatches }: { swatches: Swatch[] }) => (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(7.5rem, 1fr))', gap: '1rem' }}>
        {swatches.map((swatch) => {
            const colors = swatchColors(swatch);
            return (
                <Box key={swatch.name}>
                    <Box
                        sx={{
                            display: 'flex',
                            height: '3.5rem',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            border: '1px solid',
                            borderColor: 'divider',
                        }}
                    >
                        {colors.map((color) => <Box key={color} sx={{ flex: 1, bgcolor: color }} />)}
                    </Box>
                    <Typography variant='body2' sx={{ mt: '0.4rem', fontSize: '0.8125rem' }}>{swatch.name}</Typography>
                    <Typography variant='body2' color='text.secondary' sx={{ fontSize: '0.75rem', fontFamily: 'ui-monospace, Menlo, monospace' }}>
                        {colors.join(' | ')}
                    </Typography>
                </Box>
            );
        })}
    </Box>
);

const Note = ({ children }: { children?: string }) =>
    children ? (
        <Typography variant='body1' color='text.secondary' sx={{ fontSize: '0.9375rem', mb: '0.75rem' }}>
            {children}
        </Typography>
    ) : null;

const Block = ({ block, accent }: { block: DesignBlock; accent: string }) => {
    switch (block.type) {
        case 'text':
            return (
                <>
                    {block.paragraphs.map((paragraph) => (
                        <Typography key={paragraph} variant='body1' sx={{ mb: '1rem' }}>{paragraph}</Typography>
                    ))}
                </>
            );
        case 'swatches':
            return (
                <Box sx={{ mb: '1.5rem' }}>
                    <Note>{block.note}</Note>
                    <SwatchGrid swatches={block.swatches} />
                </Box>
            );
        case 'gradient':
            return (
                <Box sx={{ mb: '1.5rem' }}>
                    <Note>{block.note}</Note>
                    <Typography variant='body2' sx={{ mb: '0.5rem', fontSize: '0.8125rem' }}>{block.label}</Typography>
                    <Box sx={{ display: 'flex', borderRadius: '8px', overflow: 'hidden', height: '2.5rem' }}>
                        {block.swatches.map((swatch) => (
                            <Box key={swatch.name} sx={{ flex: 1, bgcolor: swatchColors(swatch)[0] }} title={swatch.name} />
                        ))}
                    </Box>
                    <Box sx={{ display: 'flex', mt: '0.4rem' }}>
                        {block.swatches.map((swatch) => (
                            <Typography key={swatch.name} variant='body2' color='text.secondary' sx={{ flex: 1, fontSize: '0.75rem', textAlign: 'center' }}>
                                {swatch.name}
                            </Typography>
                        ))}
                    </Box>
                </Box>
            );
        case 'typeScale':
            return (
                <Box sx={{ mb: '1.5rem' }}>
                    <Note>{block.note}</Note>
                    {block.styles.map((style) => (
                        <Box
                            key={style.name}
                            sx={{ display: 'flex', alignItems: 'baseline', gap: '1rem', py: '0.6rem', borderBottom: '1px solid', borderColor: 'divider' }}
                        >
                            <Typography variant='body2' color='text.secondary' sx={{ width: '6.5rem', flexShrink: 0, fontSize: '0.75rem', fontFamily: 'ui-monospace, Menlo, monospace' }}>
                                {style.name} · {style.size}
                            </Typography>
                            <Typography
                                sx={{
                                    fontFamily: block.fontFamily,
                                    fontSize: `${style.size}px`,
                                    fontWeight: style.weight ?? 400,
                                    fontStyle: style.italic ? 'italic' : 'normal',
                                    lineHeight: 1.2,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    minWidth: 0,
                                }}
                            >
                                {block.sample}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            );
        case 'spacing':
            return (
                <Box sx={{ mb: '1.5rem' }}>
                    <Note>{block.note}</Note>
                    {block.steps.map((step) => (
                        <Box key={step.name} sx={{ display: 'flex', alignItems: 'center', gap: '1rem', py: '0.25rem' }}>
                            <Typography variant='body2' color='text.secondary' sx={{ width: '6.5rem', flexShrink: 0, fontSize: '0.75rem', fontFamily: 'ui-monospace, Menlo, monospace' }}>
                                {step.name} · {step.px}px
                            </Typography>
                            <Box sx={{ width: `${step.px}px`, height: '0.75rem', borderRadius: '2px', bgcolor: accent }} />
                        </Box>
                    ))}
                </Box>
            );
        case 'radius':
            return (
                <Box sx={{ mb: '1.5rem' }}>
                    <Note>{block.note}</Note>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                        {block.steps.map((step) => (
                            <Box key={step.name} sx={{ textAlign: 'center' }}>
                                <Box sx={{ width: '3.5rem', height: '3.5rem', border: '2px solid', borderColor: 'text.primary', borderRadius: `${Math.min(step.px, 28)}px` }} />
                                <Typography variant='body2' color='text.secondary' sx={{ mt: '0.4rem', fontSize: '0.75rem', fontFamily: 'ui-monospace, Menlo, monospace' }}>
                                    {step.name}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                </Box>
            );
        case 'specimen':
            return (
                <Box sx={{ mb: '1.5rem' }}>
                    <Note>{block.note}</Note>
                    <SpecimenPanel specimen={block.specimen} />
                </Box>
            );
        case 'tags':
            return (
                <Box sx={{ mb: '1.5rem' }}>
                    <Note>{block.note}</Note>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {block.tags.map((tag) => <Chip key={tag} label={tag} size='small' variant='outlined' />)}
                    </Box>
                </Box>
            );
        case 'list':
            return (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '1rem', mb: '1.5rem' }}>
                    {block.items.map((item) => (
                        <Box key={item.title}>
                            <Typography variant='body1' sx={{ fontWeight: 600 }}>{item.title}</Typography>
                            <Typography variant='body1' color='text.secondary'>{item.description}</Typography>
                        </Box>
                    ))}
                </Box>
            );
    }
};

// A brand sample drawn in the brand's own colors and fonts, independent of the site theme
const SpecimenPanel = ({ specimen }: { specimen: Specimen }) => {
    const { colors, fonts } = specimen;
    return (
        <Box sx={{ bgcolor: colors.background, border: '1px solid', borderColor: colors.line, p: { xs: '1.5rem', md: '2rem' }, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Typography sx={{ fontFamily: fonts.body, fontWeight: 500, fontSize: '0.75rem', letterSpacing: '0.22em', textTransform: 'uppercase', color: colors.label }}>
                {specimen.eyebrow}
            </Typography>
            <Typography component='p' sx={{ fontFamily: fonts.display, fontWeight: 500, fontSize: { xs: '2.25rem', md: '2.75rem' }, lineHeight: 1.05, color: colors.text, textWrap: 'balance' }}>
                {specimen.headline[0]}
                <Box component='em' sx={{ fontStyle: 'italic', color: colors.accent }}>{specimen.headline[1]}</Box>
                {specimen.headline[2]}
            </Typography>
            <Typography sx={{ fontFamily: fonts.body, fontWeight: 300, fontSize: '1.0625rem', lineHeight: 1.45, color: colors.textSoft, maxWidth: '30rem' }}>
                {specimen.lede}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', mt: '0.5rem' }}>
                <Box sx={{ display: 'inline-flex', alignItems: 'center', minHeight: '2.5rem', px: '1.4em', borderRadius: '999px', bgcolor: colors.accent, color: colors.onAccent, fontFamily: fonts.body, fontWeight: 500, fontSize: '0.9375rem' }}>
                    {specimen.button}
                </Box>
                {specimen.pills.map((pill, i) => (
                    <Box
                        key={pill}
                        sx={{
                            display: 'inline-flex', alignItems: 'center', px: '0.85em', py: '0.3em', borderRadius: '999px',
                            border: '1px solid', borderColor: i === 0 ? colors.accent : colors.line,
                            color: i === 0 ? colors.accent : colors.text, fontFamily: fonts.body, fontSize: '0.8125rem',
                        }}
                    >
                        {pill}
                    </Box>
                ))}
            </Box>
        </Box>
    );
};

// ---- Detail page ----

const CaseStudy = ({ study, onBack }: { study: DesignCaseStudy; onBack: () => void }) => (
    <Box component='article' sx={{ display: 'flex', flexDirection: 'column', pb: '4rem' }}>
        <ButtonBase
            onClick={onBack}
            sx={{
                alignSelf: 'flex-start',
                display: 'inline-flex',
                gap: '0.4rem',
                mb: '1.5rem',
                color: 'text.secondary',
                borderRadius: '4px',
                transition: 'color 0.2s ease',
                '&:hover, &.Mui-focusVisible': { color: 'text.primary' },
            }}
        >
            <ArrowLeft size={16} aria-hidden='true' />
            <Typography variant='body1' sx={{ fontSize: '0.9375rem' }}>All design work</Typography>
        </ButtonBase>

        <Cover study={study} size='large' />
        <Box sx={{ mt: '1.5rem', mb: '0.5rem' }}>
            <Eyebrow>{study.meta}</Eyebrow>
        </Box>
        <Typography variant='h4' component='h2' sx={{ mb: '0.75rem' }}>{study.title}</Typography>
        <Typography variant='body1'>{study.summary}</Typography>
        {study.sections.map((section) => (
            <Box component='section' key={section.heading} sx={{ mt: '1.5rem' }}>
                <Typography variant='h4' component='h3' sx={{ fontSize: '1.0625rem', mb: '1rem' }}>{section.heading}</Typography>
                {section.blocks.map((block, i) => <Block key={i} block={block} accent={study.accent} />)}
            </Box>
        ))}
    </Box>
);

// ---- Page ----

const Design = () => {
    const rootRef = useRef<HTMLDivElement>(null);
    const [openSlug, setOpenSlug] = useState<string | null>(null);
    const openStudy = DESIGN_CASE_STUDIES.find((study) => study.slug === openSlug) ?? null;

    useEffect(() => {
        scrollContentToTop(rootRef.current);
    }, [openSlug]);

    return (
        <Box ref={rootRef}>
            {openStudy ? (
                <CaseStudy study={openStudy} onBack={() => setOpenSlug(null)} />
            ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Typography variant='body1' sx={{ m: '0 0 1rem 0' }}>
                        With software becoming increasingly commoditized, taste has emerged as the key differentiator for shaping products that people love. I've always obsessed over the little things that make a software beautiful, simple, and delightful to use.    
                    </Typography>
                    <Typography variant='body1' sx={{ m: '0 0 1.5rem 0' }}>
                        Below are some of my favorite projects that I've been a part of creating. 
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {DESIGN_CASE_STUDIES.map((study) => (
                            <CaseStudyCard key={study.slug} study={study} onOpen={() => setOpenSlug(study.slug)} />
                        ))}
                    </Box>
                </Box>
            )}
        </Box>
    );
};

export default Design;
