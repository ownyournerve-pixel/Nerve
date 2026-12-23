import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { product, productName, type Frame } from './collection'
import { Gallery, Icon, Photo } from './ui'
import { useI18n } from './utils/i18n'

const chapters = [
  {
    year: '2024',
    titleEn: 'Noon in Downtown',
    titleAr: 'ضهرية في وسط البلد',
    copyEn:
      'Salma designed stage costumes in Downtown Cairo while Youssef printed film at a lab off Talaat Harb. Most afternoons at twelve, they met on a quiet marble bench—Salma sketching commuters passing by as Youssef photographed the bags and jackets they carried.',
    copyAr:
      'سلمى كانت بتصمم أزياء مسرح في وسط البلد ويوسف بيحمّض أفلام في معمل متفرع من طلعت حرب. كل يوم الساعة 12 الضهر كانوا بيتقابلوا على بنش رخام هادي — سلمى ترسم الناس في الشارع ويوسف يصور الجاكيتات والشنط.',
    endingEn:
      'By autumn, their notebook was packed with cuffs, pockets, and oversized collars. Youssef wrote “nerve” on the tape spine after the first sample finally felt brave enough to wear out.',
    endingAr:
      'مع بداية الخريف كان الكشكول اتملّى تفاصيل أكمام وجيوب وياقات عريضة. يوسف كتب كلمة “NERVE” على ضهر الدوسيه أول ما طلعت أول عينة تستاهل تتلبس في الشارع.',
  },
  {
    year: '2025',
    titleEn: 'A borrowed table in Zamalek',
    titleAr: 'طرابيزة في الزمالك',
    copyEn:
      'One sketch kept returning to the wall: a cyclist cutting through Zamalek traffic, a vermilion windbreaker billowing at the wrist. Salma set out to calculate every millimeter behind that shape.',
    copyAr:
      'في سكتش واحد كان دايماً قدامنا على الحيطة: واحد ماشي بعجلة في زحمة الزمالك ولابس ويندبريكر أحمر كمه منفوش من الهوا. سلمى قررت تحسب كل ملليمتر ورا القَصّة دي.',
    endingEn:
      'Karim, a pattern cutter trained on classic Cairo tailoring, cleared half his bench every Friday afternoon. Our first paper sleeve stretched across nearly the entire table.',
    endingAr:
      'كريم، باترونيست متعلم الخياطة القاهرية الكلاسيك، كان بيفضي نص طرابيزته كل يوم جمعة العصر. أول باترون ورق لكم الجاكيت فرش بطول الطرابيزة كلها.',
  },
  {
    year: '2026',
    titleEn: 'Past the Ring Road',
    titleAr: 'بعد الدائري',
    copyEn:
      'Nour arrived with a satchel of combed Egyptian cotton, heavy wool ribs, and indigo twill swatches. Under indoor lamps the cobalt knit read near-black against red—yet harsh Cairo sun woke every shade right up.',
    copyAr:
      'نور جت ومعاها شنطة مليانة عينات قطن مصري ممشط وصوف ريب تقيل ودينم نيلي. تحت لمض الاستوديو اللون الكوبالت كان باين غامق — لكن أول ما طلع في شمس القاهرة كل درجة نطقت.',
    endingEn:
      'By spring, we packed the full rack past the Ring Road. Across the contact sheets, shell, knitwear, and denim clicked as one wardrobe—six outfits built for Out of Town.',
    endingAr:
      'مع الربيع اخدنا الستاند كله وخرجنا بعد الدائري. في الصور بان إزاي الجاكيت والنيت وير والجينز بيكملوا بعض كدولاب واحد — 6 أطقم كاملة لكبسولة Out of Town.',
  },
] as const

const textiles = [
  {
    id: 'gust',
    nameEn: 'Loomed nylon',
    nameAr: 'نايلون منسوج مجعد',
    processEn:
      'Nylon starts life as a synthetic polymer. Forced molten through fine perforations in a steel plate, it cools into unbroken filaments, gets stretched taut into yarn, and interlaces across a loom into crisp fabric.',
    processAr:
      'خيوط النايلون بتتغزل بدقة وتنشد تحت حرارة محسوبة وتدخل النول عشان تطلع قماشة خفيفة لكن ناشفة وما بتتبهدلش مع الحركة والريح.',
    designEn:
      'With the Gust shell, fabric cinches tightly at the wrist before blooming into a generous sleeve, turning every crisp crease into the coat’s most luminous surface.',
    designAr:
      'في جاكيت Gust، القماش بيتلم بأستك محكم عند المعصم ويفرد فوقه لكم واسع بيلمع مع كل كسرة وحركة.',
  },
  {
    id: 'drop',
    nameEn: 'Ribbed wool',
    nameAr: 'صوف ريب سميك',
    processEn:
      'Scouring strips raw fleece of lanolin and grit, then carding combs out knots ahead of spinning tight yarn. Knitting alternating wales of knit and purl loops builds those pronounced vertical ribs.',
    processAr:
      'الصوف بيتنضف ويتسرح كويس قبل الغزل بخيط مشدود، بعدين بيتحيك بغرز ريب رأسية بارزة تدي وزن وتماسك للقطعة.',
    designEn:
      'View the cobalt knit in profile: afternoon sun grazes the crest of every rib while the recessed grooves between them drop into deep shadow.',
    designAr:
      'بص على بلوفر Drop في شمس العصر: كل ضفيرة ريب بتلقط النور في حوافها وبتسيب ضل غامق جوا الخطوط.',
  },
  {
    id: 'line',
    nameEn: 'Indigo twill',
    nameAr: 'دينم تويل نيلي',
    processEn:
      'Classic denim marries indigo-dipped warp threads with pale unbleached weft yarns. Each pass offsets the weave by a notch, tracing the unmistakable slanted grain of sturdy twill.',
    processAr:
      'الدينم الأصلي بيجمع خيوط سدى مصبوغة بالنيلي مع لحمة قطن طبيعي فاتح، بنسج مائل واضح بيتحمل اللبس اليومي.',
    designEn:
      'Roll the hem and the lighter backing peeks out. Along Long Line, a bold topstitched seam leads the glance cleanly down the slanted weave.',
    designAr:
      'اتني الرجل يظهر الضهر الفاتح. ومع خياطة التوب ستيتش الطولية في Long Line، القَصّة بتطوّل وتبرز تفاصيل القماش.',
  },
] as const

const team = [
  {
    nameEn: 'Salma',
    nameAr: 'سلمى',
    roleEn: 'Visual direction',
    roleAr: 'التوجيه البصري',
    bioEn:
      'Salma sets the color temperature of every drop. A strip of vermilion tape stuck inside her Cairo sketchbook sparked the hue of our debut coat.',
    bioAr:
      'سلمى بتحدد باليت الألوان لكل دروب. شريط تيب أحمر قرمزي في سكتش وسط البلد هو اللي جاب درجة لون أول جاكيت.',
  },
  {
    nameEn: 'Karim',
    nameAr: 'كريم',
    roleEn: 'Pattern drafting',
    roleAr: 'تصميم الباترون',
    bioEn:
      'Karim starts strictly with card and shears—sizing each pocket to the phone, keys, or notebook it must hold, pinning it onto a toile, and testing natural reach.',
    bioAr:
      'كريم بيبدأ بالورق المقوى والمقص — بيظبط مقاس كل جيب على الموبايل والمفاتيح ويجرب حرية الحركة بنفسه.',
  },
  {
    nameEn: 'Nour',
    nameAr: 'نور',
    roleEn: 'Cloth & knitwear',
    roleAr: 'الأقمشة والتريكو',
    bioEn:
      'Nour lines Egyptian cotton and wool cuttings along the window sill to track midday glare. She chose the dense rib knit that gives our cobalt sweater real weight.',
    bioAr:
      'نور بتختبر عينات القطن المصري والصوف في شمس الضهر قبل الاعتماد. وهي اللي اختارت ضفيرة التريكو الكوبالت بوزنها المميز.',
  },
  {
    nameEn: 'Youssef',
    nameAr: 'يوسف',
    roleEn: 'Pictures & styling',
    roleAr: 'التصوير والستايلنج',
    bioEn:
      'Youssef anchors every frame in one honest gesture. On the closing frame of Out of Town, he folded back a sleeve to reveal a slender stripe.',
    bioAr:
      'يوسف بيبني كل كادر على حركة حقيقية من الشارع — حتى تفصيلة ثني الكم البسيطة في آخر لقطة في اللوك بوك.',
  },
] as const

function PieceLink({ id }: { id: string }) {
  const { lang } = useI18n()
  const p = product(id)
  if (!p) return null
  return (
    <Link className="arrow" to={'/product/' + id}>
      {productName(p, lang)}
      <Icon name="upRight" />
    </Link>
  )
}

function DesignStudy() {
  const { t } = useI18n()
  return (
    <section className="making" id="process">
      <div className="chapter-label">
        <h2>{t('Building Gust', 'إزاي اتعمل جاكيت Gust')}</h2>
      </div>
      <div className="workbench">
        <figure>
          <Photo frame="cutting" sizes="(max-width:740px) 85vw, 44vw" />
          <Photo frame="sol" sizes="(max-width:740px) 38vw, 21vw" />
          <figcaption>{t('Drafted paper block and sewn collar', 'باترون الورق وتقفيل الياقة النهائي')}</figcaption>
        </figure>
        <div>
          <article>
            <h3>{t('Born behind the curtain', 'الفكرة من كواليس المسرح')}</h3>
            <p>
              {t(
                'In Downtown theatres, Salma watched performers shrug into outerwear over bulky costumes in dim light. The fastest coats boasted roomy armholes and a tactile collar—two tricks we carried straight into Gust.',
                'في مسارح وسط البلد، سلمى لاحظت إن أسرع جاكيت بيتلبس هو اللي حرده كتفه مريحة وياقته واضحة بالإيد — ودي نفس التركيبة اللي بنينا بيها Gust.',
              )}
            </p>
          </article>
          <article>
            <h3>{t('Built for moving', 'مقصوص للحركة')}</h3>
            <p>
              {t(
                'Standing still, the sleeves hit right on cue, yet on a bike across town they crept midway up the arm. Karim slashed the elbow pattern and fanned it gently open, adding slack that tracks your forward stretch and puffs softly above the cuff at rest.',
                'وانت واقف الكم مظبوط، لكن وانت راكب عجلة أو سايق الكم بيترفع. كريم فتح الباترون عند الكوع وزوّد براح محسوب يريح فوق الأسورة وانت واقف ويفرد معاك وانت بتتحرك.',
              )}
            </p>
          </article>
          <article>
            <h3>{t('Chasing true red', 'رحلة تظبيط الدرجة الحمراء')}</h3>
            <p>
              {t(
                'Beside our swatches hung a strip of vermilion tape. What matched indoors washed rosy under bright Cairo sky, so Nour bunched each nylon square by the glass—picking the crimson that stayed rich inside every fold.',
                'درجات القماش اللي كانت تمام جوا الأتيليه كانت بتبهت في شمس القاهرة، فنور جمعت كل عينات النايلون على الشباك واخترت القرمزي اللي يفضل غني ومشبع في النور.',
              )}
            </p>
          </article>
        </div>
      </div>
    </section>
  )
}

const diary = [
  {
    frame: 'picnic' as const,
    whenEn: 'Friday, 12:10',
    whenAr: 'الجمعة · 12:10',
    titleEn: 'By the water',
    titleAr: 'على النيل',
    noteEn:
      'Salma and Nour guard their towels from the concrete steps with a paperback. On the walk down they split cold watermelon wedges with a pinch of salt in the sun.',
    noteAr:
      'سلمى ونور قاعدين على درجات الكورنيش في الشمس بعد أسبوع طويل من تجهيز العينات.',
  },
  {
    frame: 'records' as const,
    whenEn: 'Friday, 16:45',
    whenAr: 'الجمعة · 16:45',
    titleEn: 'Downtown stacks',
    titleAr: 'أسطوانات وسط البلد',
    noteEn:
      'Youssef flips backwards through dusty crates of old Arabic and jazz records off Downtown side streets, hunting a track his father used to play on quiet drives.',
    noteAr:
      'يوسف بيقلب في صناديق أسطوانات جاز وعربي قديم في حواري وسط البلد قبل الغروب.',
  },
  {
    frame: 'rally' as const,
    whenEn: 'Saturday, 09:30',
    whenAr: 'السبت · 09:30',
    titleEn: 'First to eleven',
    titleAr: 'تحدي الـ 11 نقطة',
    noteEn:
      'Karim packs two paddles everywhere, ready whenever a challenger shows up. Because the outdoor table in Heliopolis tilts slightly, players switch sides at five.',
    noteAr:
      'كريم دايماً معاه مضربين بينج بونج لأي جيم سريع الصبح في مصر الجديدة — التغيير دايماً عند 5.',
  },
] as const

function OffDuty() {
  const { t } = useI18n()
  return (
    <section className="diary wide" id="off-duty">
      <div className="diary-title">
        <h2>
          {t('After', 'بعد')}
          <br /> {t('hours', 'الشغل')}
        </h2>
        <p>{t('Weekend rolls from the NERVE crew around Cairo and beyond.', 'لقطات الويك إند لفريق نيرف في القاهرة وطريق السفر.')}</p>
      </div>
      {diary.map((item) => (
        <figure key={item.frame} className={'diary-' + item.frame}>
          <Photo
            frame={item.frame}
            sizes={
              item.frame === 'picnic' ? '(max-width:740px) 100vw, 57vw' : '(max-width:740px) 88vw, 43vw'
            }
          />
          <figcaption>
            <span>{t(item.whenEn, item.whenAr)}</span>
            <div>
              <h3>{t(item.titleEn, item.titleAr)}</h3>
              <p>{t(item.noteEn, item.noteAr)}</p>
            </div>
          </figcaption>
        </figure>
      ))}
    </section>
  )
}

const testimonials = [
  {
    id: 'twine',
    nameEn: 'Farida · Zamalek, Cairo',
    nameAr: 'فريدة · الزمالك، القاهرة',
    quoteEn:
      'I told my brother to look for the marigold scarf near the Nile bridge, and he spotted me from the car before I even waved.',
    quoteAr:
      'قلت لأخويا يدور على الكوفية الأصفر عند كوبري النيل، لمحني من العربية قبل ما ألوّحله أصلاً — لونها وخامتها تقال جداً.',
  },
  {
    id: 'bank',
    nameEn: 'Omar · New Cairo',
    nameAr: 'عمر · التجمع الخامس',
    quoteEn:
      'The Bank jacket handled a freezing evening drive out of Tagamo3 with zero bulk. Deep pockets fit my wallet, keys, and film camera.',
    quoteAr:
      'جاكيت Bank صد هوا التجمع بالليل من غير ما يبقى تقيل على الحركة، والجيوب شالت المحفظة والمفاتيح والكاميرا براحة.',
  },
  {
    id: 'fold',
    nameEn: 'Hana · Smouha, Alexandria',
    nameAr: 'هنا · سموحة، الإسكندرية',
    quoteEn:
      'Ordered on Tuesday, arrived in Alexandria Thursday morning. The Fold tote swallowed my laptop, cardigan, and market run without losing shape.',
    quoteAr:
      'طلبت يوم التلات ووصلني إسكندرية الخميس الصبح. فتحت عاينت الأول والشنطة شالت اللابتوب والكتاب ومحتفظة بشكلها.',
  },
] as const

function Testimonials() {
  const { t } = useI18n()
  const [current, setCurrent] = useState(0)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const move = (step: number) =>
    setCurrent((i) => (i + step + testimonials.length) % testimonials.length)
  return (
    <section
      className="testimonials"
      id="testimonials"
      aria-labelledby="notes-title"
      aria-roledescription="carousel"
      onKeyDown={(event) => {
        if (!(event.target instanceof HTMLButtonElement)) return
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault()
          move(event.key === 'ArrowRight' ? 1 : -1)
        }
      }}
    >
      <div className="notes-heading">
        <h2 id="notes-title">{t('Field notes', 'آراء من الشارع')}</h2>
        <div className="notes-nav">
          <button type="button" aria-label={t('Previous testimonial', 'الرأي السابق')} onClick={() => move(-1)}>
            <Icon name="left" />
          </button>
          <span>
            0{current + 1} / 0{testimonials.length}
          </span>
          <button type="button" aria-label={t('Next testimonial', 'الرأي التالي')} onClick={() => move(1)}>
            <Icon name="right" />
          </button>
        </div>
      </div>
      <div
        className="notes-spread"
        aria-live="polite"
        aria-atomic="true"
        onTouchStart={({ touches }) => {
          const { clientX: x, clientY: y } = touches[0]
          touch.current = touches.length === 1 ? { x, y } : null
        }}
        onTouchEnd={({ changedTouches }) => {
          if (!touch.current) return
          const dx = changedTouches[0].clientX - touch.current.x
          const dy = changedTouches[0].clientY - touch.current.y
          touch.current = null
          if (Math.abs(dx) > Math.max(50, Math.abs(dy))) move(dx < 0 ? 1 : -1)
        }}
      >
        {testimonials.map((item, index) => (
          <figure key={item.id} aria-hidden={index !== current}>
            <blockquote>“{t(item.quoteEn, item.quoteAr)}”</blockquote>
            <figcaption>
              <span>{t(item.nameEn, item.nameAr)}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

export function About() {
  const { t } = useI18n()
  return (
    <div className="about">
      <h1>
        {t('Built in Cairo', 'مصنوع في القاهرة')}
        <svg aria-hidden="true" viewBox="0 0 48 48">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M22 1h4v14h-4z" transform={`rotate(${i * 30} 24 24)`} />
          ))}
        </svg>
      </h1>
      <nav className="contents" aria-label={t('About sections', 'أقسام الصفحة')}>
        <a href="#history">{t('Origins', 'البداية')}</a>
        <a href="#process">{t('Studio process', 'شغل الأتيليه')}</a>
        <a href="#materials">{t('Textiles', 'الخامات')}</a>
        <a href="#team">{t('Crew', 'الفريق')}</a>
        <a href="#off-duty">{t('After hours', 'بعد الشغل')}</a>
        <a href="#testimonials">{t('Wearer notes', 'آراء العملاء')}</a>
      </nav>
      <div className="about-lead">
        <Gallery
          label={t('Atelier snapshots', 'لقطات الأتيليه')}
          slides={(['fit', 'lean', 'sit'] as Frame[]).map((f) => (
            <Photo key={f} frame={f} sizes="(max-width:740px) 100vw, 50vw" eager />
          ))}
        />
        <article>
          <h2>
            {t(
              'NERVE builds everyday silhouettes for Cairo streets and open air.',
              'نيرف بتصمّم قطع يومية بروح شوارع القاهرة وجودة تعيش.',
            )}
          </h2>
          <p>
            {t(
              'Everything began with a quiet midday hour in Downtown Cairo. Now four of us gather round one cutting table in Zamalek, still debating how a sleeve should break over the wrist.',
              'البداية كانت في ساعة هدوء بوسط البلد، ودلوقتي إحنا أربعة على طرابيزة قص واحدة في الزمالك لسه بنظبط كل سنتي في الكم والقَصّة.',
            )}
          </p>
          <p>
            {t(
              'Out of Town, our Autumn Winter ’26 capsule, traces a drive past the Ring Road. Crisp Egyptian cotton meets heavy wool ribs, made to handle sharp morning wind, bright noon sun, and late nights back in the city.',
              'كبسولة خريف وشتاء 26/27 بتجمع بين القطن المصري الثقيل والصوف الريب السميك — معمولة لبرد الصبح وشمس الظهر ومشاوير القاهرة بالليل.',
            )}
          </p>
        </article>
      </div>
      <section className="history" id="history">
        <p className="pull">
          {t(
            'Our debut wardrobe grew out of a quick sketch made in Downtown Cairo.',
            'أول مجموعة لينا بدأت من سكتش سريع اتعمل على بنش في وسط البلد.',
          )}
        </p>
        <div className="chapter-columns">
          {chapters.map((ch) => (
            <article key={ch.year}>
              <time dateTime={ch.year}>{ch.year}</time>
              <h3>{t(ch.titleEn, ch.titleAr)}</h3>
              <p>{t(ch.copyEn, ch.copyAr)}</p>
              <p>{t(ch.endingEn, ch.endingAr)}</p>
            </article>
          ))}
        </div>
      </section>
      <DesignStudy />
      <section className="materials wide" id="materials">
        <div className="chapter-label">
          <h2>{t('Textile studies', 'دراسة الخامات')}</h2>
        </div>
        <Photo frame="swatches" sizes="100vw" />
        <div className="cloth-notes">
          {textiles.map((tx) => (
            <article id={'study-' + tx.id} key={tx.id}>
              <h3>{t(tx.nameEn, tx.nameAr)}</h3>
              <p>{t(tx.processEn, tx.processAr)}</p>
              <div>
                <p>{t(tx.designEn, tx.designAr)}</p>
                <PieceLink id={tx.id} />
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="team" id="team">
        <div className="chapter-label">
          <h2>{t('Who shapes it', 'فريق الأتيليه')}</h2>
        </div>
        <figure>
          <Photo frame="atelier" sizes="100vw" />
        </figure>
        <div className="team-columns">
          {team.map((member) => (
            <article key={member.nameEn}>
              <h3>{t(member.nameEn, member.nameAr)}</h3>
              <span>{t(member.roleEn, member.roleAr)}</span>
              <p>{t(member.bioEn, member.bioAr)}</p>
            </article>
          ))}
        </div>
      </section>
      <OffDuty />
      <Testimonials />
    </div>
  )
}
