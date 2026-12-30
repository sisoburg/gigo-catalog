import { lazy, Suspense, useEffect } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { whatsappHref } from '../lib/contact'
import { Arrow } from '../components/Arrow'
import { CustomGallery } from '../components/CustomGallery'
import { LetterPairs } from '../components/custom/LetterPairs'
import { ZoomImage } from '../components/custom/ZoomImage'
import { WhatsAppButton } from '../components/custom/WhatsAppButton'
import { HeroMark } from '../components/custom/HeroMark'
import { scrollToId } from '../components/SmoothScroll'
import lettersRing from '../assets/custom/liza-letters.jpg'
import violinSource from '../assets/custom/violin-source.jpg'
import violinRing from '../assets/custom/liza-violin.jpg'
import violinModel from '../assets/custom/models/violine.glb?url'
import pendantModel from '../assets/custom/models/names-pendant.glb?url'
import drawing from '../assets/custom/aryeh-drawing.jpg'
import drawingBracelet from '../assets/custom/aryeh-drawing-real.jpg'
import fox from '../assets/custom/aryeh-image.jpg'
import foxBracelet from '../assets/custom/aryeh-image-real.jpg'
import styles from './Custom.module.css'

// three.js is large; only this page's viewer needs it.
const ModelViewer = lazy(() => import('../components/custom/ModelViewer'))
// The signet face points along +x in the file: stand the band up, then turn the face forward.
const VIOLIN_POSE: [number, number, number, 'YXZ'] = [-Math.PI / 2, -Math.PI / 2 + 0.2, 0, 'YXZ']

const PENDANT_POSE: [number, number, number, 'XYZ'] = [0, 0, 0, 'XYZ']

interface Text {
  en: string
  he: string
}

const STEPS: Record<'liza' | 'bracelet' | 'own', Text[]> = {
  liza: [
    { en: 'Send two letters or a picture you love.', he: 'שולחים שתי אותיות או תמונה שאתם אוהבים.' },
    { en: 'We agree on the design and the price together.', he: 'מסכמים יחד על העיצוב והמחיר.' },
    { en: 'We make your ring.', he: 'אנחנו מכינים את הטבעת.' },
  ],
  bracelet: [
    { en: 'Photograph a drawing, or pick a picture, and send it.', he: 'מצלמים ציור, או בוחרים תמונה, ושולחים.' },
    { en: 'We agree on the design and the price together.', he: 'מסכמים יחד על העיצוב והמחיר.' },
    { en: 'We make your bracelet.', he: 'אנחנו מכינים את הצמיד.' },
  ],
  own: [
    { en: 'Tell us what it should hold: names, a memory, a symbol.', he: 'מספרים לנו מה חשוב שיהיה בו: שמות, זיכרון, סמל.' },
    { en: 'We agree on the design and the price together.', he: 'מסכמים יחד על העיצוב והמחיר.' },
    { en: 'We make your piece.', he: 'אנחנו מכינים את התכשיט.' },
  ],
}

/** The words of one piece: what it is, how it works, and where to start. */
function Intro({ id, name, tagline, message }: { id: keyof typeof STEPS; name: Text; tagline: Text; message: Text }) {
  const { locale } = useLanguage()
  const he = locale === 'he'
  return (
    <div className={styles.intro}>
      <h2 id={id} className={styles.name}>
        {name[locale]}
      </h2>
      <p className={styles.tagline}>{tagline[locale]}</p>
      <ol className={styles.steps} aria-label={he ? 'איך זה עובד' : 'How it works'}>
        {STEPS[id].map((step) => (
          <li key={step.en}>{step[locale]}</li>
        ))}
      </ol>
      <WhatsAppButton href={whatsappHref(locale, message[locale])}>{he ? 'להתחיל בוואטסאפ' : 'Start on WhatsApp'}</WhatsAppButton>
    </div>
  )
}

const CHAPTERS = [
  { id: 'liza', en: 'Liza ring', he: 'טבעת ליזה' },
  { id: 'bracelet', en: 'Aryeh bracelet', he: 'צמיד אריה' },
  { id: 'own', en: 'Your own design', he: 'עיצוב אישי' },
]

export function Custom() {
  const { locale } = useLanguage()
  const he = locale === 'he'

  useEffect(() => {
    const previous = document.title
    document.title = 'Custom jewelry · תכשיטים בהתאמה אישית | GIGO'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <main id="main" tabIndex={-1} className={styles.main}>
      <div className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroText}>
            <h1 className={styles.title}>{he ? 'בהתאמה אישית' : 'Custom'}</h1>
            <p className={styles.lead}>
              {he ? 'לענוד את הסיפור שלכם. ' : 'Wear your own story. '}
              {he
                ? 'אותיות, ציור, תמונה או רק רעיון. אנחנו הופכים אותם לתכשיט.'
                : 'Letters, a drawing, a photo or only an idea. We turn it into jewelry.'}
            </p>
            <nav className={styles.chapters} aria-label={he ? 'התכשיטים בעמוד' : 'Pieces on this page'}>
              {CHAPTERS.map((c) => (
                <button key={c.id} type="button" onClick={() => scrollToId(c.id)}>
                  {c[locale]} <Arrow />
                </button>
              ))}
            </nav>
          </div>
          <div className={styles.heroMark}>
            <HeroMark />
          </div>
        </div>
      </div>

      <CustomGallery />

      <section data-field="blush" className={`sheet ${styles.piece}`} aria-labelledby="liza">
        <Intro
          id="liza"
          name={{ en: 'Liza ring', he: 'טבעת ליזה' }}
          tagline={{ en: 'A signet with your initials, tangled for good, or an image.', he: 'טבעת חותם עם האותיות שלכם, שזורות זו בזו, או עם תמונה.' }}
          message={{ en: "Hi! I'd like a custom Liza ring: ", he: 'היי! אשמח לטבעת ליזה בהתאמה אישית: ' }}
        />
        <div className={styles.examples}>
          <figure>
            <div className={styles.letters}>
              <LetterPairs />
              <ZoomImage
                src={lettersRing}
                width={1024}
                height={620}
                className={styles.fill}
                alt={he ? 'טבעת ליזה מכסף עם שתי אותיות בתבליט' : 'Silver Liza ring with two raised letters'}
              />
            </div>
            <figcaption>{he ? 'שתי אותיות, סימן אחד' : 'Two letters, one mark'}</figcaption>
          </figure>
          <figure>
            <div className={styles.journey}>
              <ZoomImage
                src={violinSource}
                width={640}
                height={800}
                className={styles.photo}
                alt={he ? 'תליון כסף בצורת כינור על שרשרת' : 'Silver violin-shaped pendant on a chain'}
              />
              <div className={styles.model}>
                <Suspense fallback={<div className={styles.photo} />}>
                  <ModelViewer
                    url={violinModel}
                    pose={VIOLIN_POSE}
                    label={he ? 'מודל תלת־ממד של הטבעת. מסובבים בגרירה או במקשי החצים.' : '3D model of the ring. Drag or use the arrow keys to turn it.'}
                  />
                </Suspense>
              </div>
              <ZoomImage
                src={violinRing}
                width={640}
                height={800}
                className={styles.photo}
                alt={he ? 'טבעת ליזה עם תבליט כינור' : 'Liza ring with the violin relief'}
              />
            </div>
            <figcaption>{he ? 'תליון כינור שהפך לטבעת. גררו את המודל לסיבוב.' : 'A violin pendant became a ring. Drag the model to turn it.'}</figcaption>
          </figure>
        </div>
      </section>

      <section data-field="sage" className={`sheet sheetBack ${styles.piece} ${styles.flipped}`} aria-labelledby="bracelet">
        <Intro
          id="bracelet"
          name={{ en: 'Aryeh bracelet', he: 'צמיד אריה' }}
          tagline={{ en: 'Little drawings, kept forever.', he: 'ציורים קטנים, לתמיד.' }}
          message={{ en: "Hi! I'd like a custom Aryeh bracelet: ", he: 'היי! אשמח לצמיד אריה בהתאמה אישית: ' }}
        />
        <div className={styles.examples}>
          <figure>
            <div className={styles.pair}>
              <ZoomImage src={drawing} width={1100} height={800} className={styles.wide} alt={he ? 'ציור ילדים בטוש ורוד' : "A child's drawing in pink marker"} />
              <ZoomImage
                src={drawingBracelet}
                width={660}
                height={480}
                className={styles.wide}
                alt={he ? 'צמיד זהב עם הציור חרוט עליו' : 'Gold bracelet with the drawing engraved on it'}
              />
            </div>
            <figcaption>{he ? 'ציור של ילדים, חרוט על הצמיד' : "A child's drawing, engraved"}</figcaption>
          </figure>
          <figure>
            <div className={styles.pair}>
              <ZoomImage src={fox} width={1200} height={628} className={styles.wide} alt={he ? 'פסל שועל מחימר' : 'A fox modelled in clay'} />
              <ZoomImage src={foxBracelet} width={1078} height={564} className={styles.wide} alt={he ? 'צמיד עם תבליט שועל' : 'Bracelet with a fox in relief'} />
            </div>
            <figcaption>{he ? 'שועל מחימר שהפך לתבליט' : 'A clay fox, now a relief'}</figcaption>
          </figure>
        </div>
      </section>

      <section data-field="blush" className={`sheet ${styles.piece}`} aria-labelledby="own">
        <Intro
          id="own"
          name={{ en: 'Your own design', he: 'עיצוב משלכם' }}
          tagline={{ en: "Bring us a story. We'll give it a shape.", he: 'ספרו לנו סיפור, וניתן לו צורה.' }}
          message={{ en: "Hi! I'd like a piece designed for me: ", he: 'היי! אשמח לתכשיט בעיצוב אישי: ' }}
        />
        <div className={styles.examples}>
          <figure className={styles.single}>
            <Suspense fallback={<div className={styles.photo} />}>
              <ModelViewer
                url={pendantModel}
                pose={PENDANT_POSE}
                startMetal="gold"
                label={he ? 'מודל תלת־ממד של התליון. מסובבים בגרירה או במקשי החצים.' : '3D model of the pendant. Drag or use the arrow keys to turn it.'}
              />
            </Suspense>
            <figcaption>{he ? 'עץ משמות הילדים של הלקוח. גררו לסיבוב.' : "A tree made of the customer's children's names. Drag to turn."}</figcaption>
          </figure>
        </div>
      </section>
    </main>
  )
}
