import { Lightbulb } from '@phosphor-icons/react';
import {
  ADDON_OPTIONS,
  COLUMN_COLOR_OPTIONS,
  DEPTH_OPTIONS,
  DRAWER_COLOR_OPTIONS,
  DRAWER_COUNT_OPTIONS,
  HANDLE_OPTIONS,
  HEIGHT_OPTIONS,
  LENGTH_OPTIONS,
  LIGHTING_OPTIONS,
  MONITOR_OPTIONS,
  PC_COLOR_OPTIONS,
  PC_OPTIONS,
  SURFACE_OPTIONS,
  THICKNESS_OPTIONS,
  WALL_COLOR_OPTIONS,
  findById,
} from '../config.js';
import { useConfigurator } from '../state/ConfiguratorContext.jsx';
import { formatSAR } from '../state/specText.js';
import { Choice, Field, Pill, PriceBadge, SectionCard, Swatch } from './shared.jsx';

function DimensionsCard() {
  const { config, setOption } = useConfigurator();

  return (
    <SectionCard
      index={1}
      title="مقاسات الطاولة"
      description="المقاسات الرسمية لطاولة اليكس — يتحدّث السعر والمشهد فورًا."
    >
      <Field label="الطول" hint="سم">
        <div className="choice-grid choice-grid--six">
          {LENGTH_OPTIONS.map((option) => (
            <Choice
              key={option.value}
              active={config.length === option.value}
              onClick={() => setOption('length', option.value)}
              label={`${option.value} سم`}
              hint={option.note || undefined}
              badge={<PriceBadge amount={option.priceDelta} />}
              recommended={Boolean(option.note) && !config.addons.includes('column')}
            />
          ))}
        </div>
      </Field>

      <Field label="العمق" hint="سم">
        <div className="choice-grid choice-grid--five">
          {DEPTH_OPTIONS.map((option) => (
            <Choice
              key={option.value}
              active={config.depth === option.value}
              onClick={() => setOption('depth', option.value)}
              label={`${option.value} سم`}
              badge={<PriceBadge amount={option.priceDelta} />}
            />
          ))}
        </div>
      </Field>

      <Field label="ارتفاع الطاولة" hint="سم">
        <div className="choice-grid choice-grid--three">
          {HEIGHT_OPTIONS.map((option) => (
            <Choice
              key={option.value}
              active={config.height === option.value}
              onClick={() => setOption('height', option.value)}
              label={`${option.value} سم`}
              hint={option.hint || undefined}
            />
          ))}
        </div>
      </Field>

      <Field label="سمك السطح" hint="ثابت حسب المواصفة">
        <div className="fixed-spec">
          <strong className="tabular">{THICKNESS_OPTIONS[0].label}</strong>
          <span>السماكة المعتمدة لسطح طاولة اليكس</span>
        </div>
      </Field>

      <div className="pill-row" aria-label="ملخص المقاسات">
        <Pill>الطول {config.length} سم</Pill>
        <Pill>العمق {config.depth} سم</Pill>
        <Pill>الارتفاع {config.height} سم</Pill>
        <Pill>السماكة {config.thickness} سم</Pill>
      </div>
    </SectionCard>
  );
}

function SurfaceCard() {
  const { config, setOption } = useConfigurator();
  const selected = findById(SURFACE_OPTIONS, config.surface);

  return (
    <SectionCard
      index={2}
      title="لون سطح الطاولة"
      description="تشطيبات مستوحاة من عينات ARAK المرسلة"
    >
      <div className="swatch-grid">
        {SURFACE_OPTIONS.map((option) => (
          <Swatch
            key={option.id}
            active={config.surface === option.id}
            onClick={() => setOption('surface', option.id)}
            color={option.color}
            label={option.label}
          />
        ))}
      </div>
      <p className="selection-line">
        التشطيب المختار: <strong>{selected?.label ?? `ARAK ${config.surface}`}</strong>
      </p>
    </SectionCard>
  );
}

function DrawersCard() {
  const { config, setOption } = useConfigurator();

  return (
    <SectionCard
      index={3}
      title="لون وحدات الأدراج"
      description="نفس تشطيبات ARAK المتعددة للهيكل، مع عدد الأدراج ونوع المقابض."
    >
      <Field label="لون الأدراج">
        <div className="swatch-grid">
          {DRAWER_COLOR_OPTIONS.map((option) => (
            <Swatch
              key={option.id}
              active={config.drawerColor === option.id}
              onClick={() => setOption('drawerColor', option.id)}
              color={option.color}
              label={option.label}
            />
          ))}
        </div>
      </Field>

      <Field label="عدد الأدراج">
        <div className="choice-grid choice-grid--three">
          {DRAWER_COUNT_OPTIONS.map((option) => (
            <Choice
              key={option.value}
              active={config.drawerCount === option.value}
              onClick={() => setOption('drawerCount', option.value)}
              label={option.label}
            />
          ))}
        </div>
      </Field>

      <Field label="المقابض">
        <div className="choice-grid choice-grid--two">
          {HANDLE_OPTIONS.map((option) => (
            <Choice
              key={option.id}
              active={config.handles === option.id}
              onClick={() => setOption('handles', option.id)}
              label={option.label}
            />
          ))}
        </div>
      </Field>
    </SectionCard>
  );
}

function WallCard() {
  const { config, setOption } = useConfigurator();

  return (
    <SectionCard
      index={4}
      title="لون الجدار"
      description="لوّن جدار الغرفة وأضف ألواحًا خشبية رأسية اختيارية."
    >
      <div className="swatch-grid">
        {WALL_COLOR_OPTIONS.map((option) => (
          <Swatch
            key={option.id}
            active={config.wallColor === option.id}
            onClick={() => setOption('wallColor', option.id)}
            color={option.color}
            label={option.label}
          />
        ))}
      </div>

      <Field label="ملمس الجدار">
        <div className="choice-grid choice-grid--two">
          <Choice
            active={!config.wallSlats}
            onClick={() => setOption('wallSlats', false)}
            label="جدار ناعم"
            hint="التشطيب الافتراضي"
            badge={<PriceBadge amount={0} />}
          />
          <Choice
            active={config.wallSlats}
            onClick={() => setOption('wallSlats', true)}
            label="ألواح خشبية رأسية"
            hint="إضافة بلا تكلفة"
            badge={<PriceBadge amount={0} />}
          />
        </div>
      </Field>
    </SectionCard>
  );
}

function AddonsCard() {
  const { config, price, setOption, toggleAddon, clearAddons, copySpecs, reset } =
    useConfigurator();
  const drawerColor =
    findById(DRAWER_COLOR_OPTIONS, config.drawerColor) ?? DRAWER_COLOR_OPTIONS[0];

  function setQuantity(raw) {
    const parsed = Number(raw);
    const value = Number.isFinite(parsed) ? Math.round(parsed) : 1;
    setOption('quantity', Math.min(20, Math.max(1, value)));
  }

  return (
    <SectionCard
      index={5}
      title="الإضافات ومكان البي سي"
      description="اضف ما يناسبك، واختر مكان الجهاز والإضاءة وعدد الشاشات."
    >
      {[200, 220, 240].includes(config.length) &&
        !config.addons.includes('column') && (
          <div className="suggestion" role="note">
            <span className="suggestion__icon" aria-hidden="true">
              <Lightbulb size={18} weight="fill" />
            </span>
            <span className="suggestion__copy">
              <strong>ينصح بإضافة عمود لهذا المقاس</strong>
              <span>لثبات أفضل لسطح {config.length} سم وتوزيع الوزن بالتساوي.</span>
            </span>
            <button type="button" onClick={() => toggleAddon('column')}>
              أضف العمود +99 ر.س
            </button>
          </div>
        )}

      <Field label="الإضافات" hint="يمكن اختيار أكثر من إضافة">
        <div className="choice-grid choice-grid--three">
          {ADDON_OPTIONS.map((option) => {
            const active =
              option.id === 'none'
                ? config.addons.length === 0
                : config.addons.includes(option.id);
            return (
              <Choice
                key={option.id}
                active={active}
                onClick={() =>
                  option.id === 'none' ? clearAddons() : toggleAddon(option.id)
                }
                label={option.label}
                badge={<PriceBadge amount={option.priceDelta} />}
                recommended={
                  option.id === 'column' &&
                  [200, 220, 240].includes(config.length) &&
                  !config.addons.includes('column')
                }
              />
            );
          })}
        </div>
      </Field>

      {config.addons.includes('column') && (
        <Field label="لون العامود">
          <div className="choice-grid choice-grid--two">
            {COLUMN_COLOR_OPTIONS.map((option) => (
              <Swatch
                key={option.id}
                active={config.columnColor === option.id}
                onClick={() => setOption('columnColor', option.id)}
                color={option.color}
                label={option.label}
              />
            ))}
          </div>
        </Field>
      )}

      {config.addons.includes('cable-bridge') && (
        <p className="selection-line">
          لون الجسر يتبع لون الأدراج تلقائيًا:{' '}
          <strong>{drawerColor.label}</strong>
        </p>
      )}

      <Field label="مكان جهاز البي سي">
        <div className="choice-grid choice-grid--three">
          {PC_OPTIONS.map((option) => (
            <Choice
              key={option.id}
              active={config.pc === option.id}
              onClick={() => setOption('pc', option.id)}
              label={option.label}
            />
          ))}
        </div>
      </Field>

      <Field label="لون صندوق البي سي">
        <div className="choice-grid choice-grid--two">
          {PC_COLOR_OPTIONS.map((option) => (
            <Swatch
              key={option.id}
              active={config.pcColor === option.id}
              onClick={() => setOption('pcColor', option.id)}
              color={option.color}
              label={option.label}
            />
          ))}
        </div>
      </Field>

      <Field label="الشاشات">
        <div className="choice-grid choice-grid--three">
          {MONITOR_OPTIONS.map((option) => (
            <Choice
              key={option.value}
              active={config.monitors === option.value}
              onClick={() => setOption('monitors', option.value)}
              label={option.label}
            />
          ))}
        </div>
      </Field>

      <Field label="إضاءة الغرفة">
        <div className="choice-grid choice-grid--two">
          {LIGHTING_OPTIONS.map((option) => (
            <Choice
              key={option.id}
              active={config.lighting === option.id}
              onClick={() => setOption('lighting', option.id)}
              label={option.label}
            />
          ))}
        </div>
      </Field>

      <Field label="الكمية" hint="الحد الأقصى 20 قطعة">
        <div className="quantity-row">
          <div className="quantity-stepper">
            <button
              type="button"
              onClick={() => setQuantity(config.quantity - 1)}
              aria-label="تقليل الكمية"
            >
              −
            </button>
            <input
              id="quantity"
              type="number"
              min="1"
              max="20"
              inputMode="numeric"
              value={config.quantity}
              onChange={(event) => setQuantity(event.target.value)}
              aria-label="الكمية"
            />
            <button
              type="button"
              onClick={() => setQuantity(config.quantity + 1)}
              aria-label="زيادة الكمية"
            >
              +
            </button>
          </div>
          {[1, 2, 3, 5].map((value) => (
            <button
              key={value}
              type="button"
              className={`quantity-chip${config.quantity === value ? ' is-active' : ''}`}
              onClick={() => setQuantity(value)}
              aria-pressed={config.quantity === value}
            >
              {value}
            </button>
          ))}
        </div>
      </Field>

      <div className="breakdown" aria-label="تفصيل السعر">
        <h3>تفصيل السعر</h3>
        <ul>
          {price.lines.map((line, index) => (
            <li
              key={`${line.label}-${index}`}
              className={line.isTotal ? 'breakdown__total' : ''}
            >
              <span>{line.label}</span>
              <span className="tabular">
                {line.isQuantity
                  ? `× ${formatSAR(line.amount)}`
                  : `${formatSAR(line.amount)} ر.س`}
              </span>
            </li>
          ))}
        </ul>
        <p className="breakdown__equation">
          السعر الأساسي + فروق المقاسات + الإضافات = سعر القطعة، ثم تُضرب في الكمية.
        </p>
      </div>

      <div className="card__actions">
        <button type="button" className="btn btn--outline" onClick={copySpecs}>
          نسخ مواصفات التصميم
        </button>
        <button type="button" className="btn btn--ghost" onClick={reset}>
          إعادة ضبط
        </button>
      </div>
    </SectionCard>
  );
}

export default function ConfigCards() {
  return (
    <div className="cards">
      <DimensionsCard />
      <SurfaceCard />
      <DrawersCard />
      <WallCard />
      <AddonsCard />
    </div>
  );
}
