import { lazy, Suspense, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { whatsappHref } from '../lib/contact'
import { Arrow } from '../components/Arrow'
import { CustomGallery } from '../components/CustomGallery'
import { LetterPairs } from '../components/custom/LetterPairs'
import { ZoomImage } from '../components/custom/ZoomImage'
import { Stepper, type Step } from '../components/custom/Stepper'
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

const RING_STEPS: Step[] = [
  {
    title: { en: 'Send it', he: 'שולחים' },
    body: { en: 'Two letters or a picture you love. A WhatsApp message is enough to begin.', he: 'שתי אותיות, או תמונה שאתם אוהבים. הודעת וואטסאפ מספיקה כדי להתחיל.' },
  },
  {
    title: { en: 'We design it', he: 'מעצבים' },
    body: { en: 'We shape your mark for the ring, and agree on the design and the price together.', he: 'אנחנו מתאימים את הסימן לטבעת, ומסכמים יחד על העיצוב והמחיר.' },
  },
  {
    title: { en: 'We make it', he: 'מכינים' },
    body: { en: 'Once you love it, we make your ring.', he: 'כשאתם אוהבים את התוצאה, אנחנו מכינים את הטבעת.' },
  },
]

const BRACELET_STEPS: Step[] = [
  {
    title: { en: 'Send it', he: 'שולחים' },
    body: { en: 'A drawing from the fridge door, or a picture. Just photograph it and send.', he: 'ציור מהמקרר, או תמונה. פשוט מצלמים ושולחים.' },
  },
  {
    title: { en: 'We design it', he: 'מעצבים' },
    body: { en: 'We fit it to the bracelet, and agree on the design and the price together.', he: 'אנחנו מתאימים אותו לצמיד, ומסכמים יחד על העיצוב והמחיר.' },
  },
  {
    title: { en: 'We make it', he: 'מכינים' },
    body: { en: 'Once you love it, we make your bracelet.', he: 'כשאתם אוהבים את התוצאה, אנחנו מכינים את הצמיד.' },
  },
]

const OWN_STEPS: Step[] = [
  {
    title: { en: 'Send it', he: 'שולחים' },
    body: { en: 'Names, a memory, a symbol. Tell us what it should hold.', he: 'שמות, זיכרון, סמל. ספרו לנו מה חשוב שיהיה בו.' },
  },
  {
    title: { en: 'We design it', he: 'מעצבים' },
    body: { en: 'We turn it into a design, and agree on it and on the price together.', he: 'אנחנו הופכים את זה לעיצוב, ומסכמים יחד עליו ועל המחיר.' },
  },
  {
    title: { en: 'We make it', he: 'מכינים' },
    body: { en: 'Once you love it, we make your piece.', he: 'כשאתם אוהבים את התוצאה, אנחנו מכינים את התכשיט.' },
  },
]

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

      <section data-field="beige" className={styles.piece} aria-labelledby="liza">
        <div className={styles.inner}>
        <header className={styles.intro}>
          <h2 id="liza" className={styles.name}>
            {he ? (<><span>טבעת</span> ליזה</>) : (<>Liza <span>ring</span></>)}
          </h2>
          <p className={styles.tagline}>{he ? 'האותיות שלכם, שזורות זו בזו.' : 'Your initials, tangled for good.'}</p>
          <p className={styles.text}>
            {he
              ? 'טבעת חותם עם פינה שמחכה לסימן שלכם: אותיות או תמונה.'
              : 'A signet ring with a corner kept for your mark: letters or an image.'}
          </p>
        </header>

        <Stepper
          steps={RING_STEPS}
          label={he ? 'איך זה עובד: טבעת ליזה' : 'How it works: Liza ring'}
          message={{ en: "Hi! I'd like a custom Liza ring: ", he: 'היי! אשמח לטבעת ליזה בהתאמה אישית: ' }}
        />

        <div className={styles.way}>
          <h3 className={styles.wayName}>{he ? 'שתי אותיות, סימן אחד' : 'Two letters, one mark'}</h3>
          <p className={styles.text}>
            {he ? 'בחרו שתי אותיות, ואנחנו נשזור אותן.' : 'Pick two letters and we weave them together.'}
          </p>
          <div className={styles.letters}>
            <LetterPairs />
            <figure className={styles.figure}>
              <ZoomImage
                src={lettersRing}
                width={1024}
                height={620}
                className={styles.wide}
                alt={he ? 'טבעת ליזה מכסף עם שתי אותיות בתבליט' : 'Silver Liza ring with two raised letters'}
              />
              <figcaption>{he ? 'לדוגמה: טבעת עם אותיות' : 'Example: a lettered ring'}</figcaption>
            </figure>
          </div>
        </div>

        <div className={styles.way}>
          <h3 className={styles.wayName}>{he ? 'מתליון לטבעת' : 'From pendant to ring'}</h3>
          <p className={styles.text}>
            {he
              ? 'תליון כינור ששלחו לנו הפך לתבליט קטן על הטבעת.'
              : 'A violin pendant became a tiny relief on the ring.'}
          </p>
          <ol className={styles.journey}>
            <li>
              <figure className={styles.figure}>
                <ZoomImage
                  src={violinSource}
                  width={640}
                  height={800}
                  className={styles.photo}
                  alt={he ? 'תליון כסף בצורת כינור על שרשרת' : 'Silver violin-shaped pendant on a chain'}
                />
                <figcaption>{he ? '1. התמונה' : '1. The image'}</figcaption>
              </figure>
            </li>
            <li>
              <figure className={styles.figure}>
                <Suspense fallback={<div className={styles.photo} />}>
                  <ModelViewer
                    url={violinModel}
                    pose={VIOLIN_POSE}
                    label={he ? 'מודל תלת־ממד של הטבעת. מסובבים בגרירה או במקשי החצים.' : '3D model of the ring. Drag or use the arrow keys to turn it.'}
                  />
                </Suspense>
                <figcaption>{he ? '2. המודל: גררו לסיבוב, הקישו להגדלה' : '2. The 3D model: drag to turn, click to enlarge'}</figcaption>
              </figure>
            </li>
            <li>
              <figure className={styles.figure}>
                <ZoomImage
                  src={violinRing}
                  width={640}
                  height={800}
                  className={styles.photo}
                  alt={he ? 'טבעת ליזה עם תבליט כינור' : 'Liza ring with the violin relief'}
                />
                <figcaption>{he ? '3. הטבעת' : '3. The ring'}</figcaption>
              </figure>
            </li>
          </ol>
        </div>
        </div>
      </section>

      <section data-field="blue" className={styles.piece} aria-labelledby="bracelet">
        <div className={styles.inner}>
        <header className={styles.intro}>
          <h2 id="bracelet" className={styles.name}>
            {he ? (<><span>צמיד</span> אריה</>) : (<>Aryeh <span>bracelet</span></>)}
          </h2>
          <p className={styles.tagline}>{he ? 'ציורים קטנים, לתמיד.' : 'Little drawings, kept forever.'}</p>
          <p className={styles.text}>{he ? 'הציור או התמונה שלכם על צמיד.' : 'Your drawing or image on a bracelet.'}</p>
        </header>

        <Stepper
          steps={BRACELET_STEPS}
          label={he ? 'איך זה עובד: צמיד אריה' : 'How it works: Aryeh bracelet'}
          message={{ en: "Hi! I'd like a custom Aryeh bracelet: ", he: 'היי! אשמח לצמיד אריה בהתאמה אישית: ' }}
        />

        <div className={styles.way}>
          <h3 className={styles.wayName}>{he ? 'משרבוט למזכרת' : 'From scribble to keepsake'}</h3>
          <p className={styles.text}>{he ? 'ציור של ילדים, חרוט על הצמיד.' : "A child's drawing, engraved on the bracelet."}</p>
          <ol className={styles.pair}>
            <li>
              <figure className={styles.figure}>
                <ZoomImage
                  src={drawing}
                  width={1100}
                  height={800}
                  className={styles.wide}
                  alt={he ? 'ציור ילדים בטוש ורוד' : "A child's drawing in pink marker"}
                />
                <figcaption>{he ? '1. הציור' : '1. The drawing'}</figcaption>
              </figure>
            </li>
            <li>
              <figure className={styles.figure}>
                <ZoomImage
                  src={drawingBracelet}
                  width={660}
                  height={480}
                  className={styles.wide}
                  alt={he ? 'צמיד זהב עם הציור חרוט עליו' : 'Gold bracelet with the drawing engraved on it'}
                />
                <figcaption>{he ? '2. הצמיד' : '2. The bracelet'}</figcaption>
              </figure>
            </li>
          </ol>
        </div>

        <div className={styles.way}>
          <h3 className={styles.wayName}>{he ? 'שועל מחימר, על היד' : 'A clay fox, on your wrist'}</h3>
          <p className={styles.text}>{he ? 'שועל מפוסל הפך לתבליט על הצמיד.' : 'A sculpted fox became a relief on the bracelet.'}</p>
          <ol className={styles.pair}>
            <li>
              <figure className={styles.figure}>
                <ZoomImage
                  src={fox}
                  width={1200}
                  height={628}
                  className={styles.wide}
                  alt={he ? 'פסל שועל מחימר' : 'A fox modelled in clay'}
                />
                <figcaption>{he ? '1. התמונה' : '1. The image'}</figcaption>
              </figure>
            </li>
            <li>
              <figure className={styles.figure}>
                <ZoomImage
                  src={foxBracelet}
                  width={1078}
                  height={564}
                  className={styles.wide}
                  alt={he ? 'צמיד עם תבליט שועל' : 'Bracelet with a fox in relief'}
                />
                <figcaption>{he ? '2. הצמיד' : '2. The bracelet'}</figcaption>
              </figure>
            </li>
          </ol>
        </div>
        </div>
      </section>

      <section data-field="sage" className={styles.piece} aria-labelledby="own">
        <div className={styles.inner}>
        <header className={styles.intro}>
          <h2 id="own" className={styles.name}>
            {he ? (<><span>עיצוב</span> משלכם</>) : (<><span>Your</span> own design</>)}
          </h2>
          <p className={styles.tagline}>{he ? 'ספרו לנו סיפור, וניתן לו צורה.' : "Bring us a story. We'll give it a shape."}</p>
          <p className={styles.text}>
            {he ? 'תליון או כל דבר אחר. אפשר לעצב כל רעיון.' : 'A pendant or anything else. It can be any design.'}
          </p>
        </header>

        <Stepper
          steps={OWN_STEPS}
          label={he ? 'איך זה עובד: עיצוב אישי' : 'How it works: your own design'}
          message={{ en: "Hi! I'd like a piece designed for me: ", he: 'היי! אשמח לתכשיט בעיצוב אישי: ' }}
        />

        <div className={styles.way}>
          <h3 className={styles.wayName}>{he ? 'שמות שצמחו לעץ' : 'Names that grew into a tree'}</h3>
          <p className={styles.text}>
            {he ? 'התליון הזה עוצב על בסיס שמות הילדים של הלקוח.' : "This pendant is based on the names of the customer's children."}
          </p>
          <figure className={`${styles.figure} ${styles.single}`}>
            <Suspense fallback={<div className={styles.photo} />}>
              <ModelViewer
                url={pendantModel}
                pose={PENDANT_POSE}
                startMetal="gold"
                label={he ? 'מודל תלת־ממד של התליון. מסובבים בגרירה או במקשי החצים.' : '3D model of the pendant. Drag or use the arrow keys to turn it.'}
              />
            </Suspense>
            <figcaption>{he ? 'גררו לסיבוב, הקישו להגדלה' : 'Drag to turn, click to enlarge'}</figcaption>
          </figure>
        </div>
        </div>
      </section>

      <div data-field="beige" className={styles.closing}>
        <p className={styles.closingTitle}>{he ? 'ומה יספר שלכם?' : 'What will yours say?'}</p>
        <div className={styles.cta}>
          <WhatsAppButton href={whatsappHref(locale, he ? 'היי! אשמח לתכשיט בהתאמה אישית: ' : "Hi! I'd like a custom piece: ")}>
            {he ? 'להתחיל בוואטסאפ' : 'Start on WhatsApp'}
          </WhatsAppButton>
        </div>
        <Link to="/" className={styles.home}>
          <Arrow back /> {he ? 'לעמוד הראשי' : 'Back to the main page'}
        </Link>
      </div>
    </main>
  )
}
