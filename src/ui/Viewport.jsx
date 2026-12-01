import { ArrowsClockwise, Camera, Rows } from '@phosphor-icons/react';
import SceneCanvas from '../three/Scene.jsx';
import { useConfigurator } from '../state/ConfiguratorContext.jsx';

const CAMERA_OPTIONS = [
  { id: 'perspective', label: 'منظور' },
  { id: 'front', label: 'أمامي' },
  { id: 'side', label: 'جانبي' },
  { id: 'top', label: 'علوي' },
];

export default function Viewport() {
  const {
    config,
    cameraView,
    setCameraView,
    drawersOpen,
    autoRotate,
    toggleDrawers,
    toggleAutoRotate,
  } = useConfigurator();

  return (
    <div className="viewport-shell">
      <section className="viewport" aria-label="معاينة ثلاثية الأبعاد لطاولة القيمنق">
        <div className="viewport__canvas">
          <SceneCanvas
            config={config}
            cameraView={cameraView}
            drawersOpen={drawersOpen}
            autoRotate={autoRotate}
          />
        </div>

        <div className="viewport__top">
          <span className="badge badge--hint">
            <span className="badge__dot" aria-hidden="true" />
            <span>اسحب للتدوير</span>
            <span className="badge__extra">• قرّب بإصبعين</span>
          </span>

          <div className="viewer-tools" role="group" aria-label="خيارات العرض">
            <button
              type="button"
              className={drawersOpen ? 'is-active' : ''}
              onClick={toggleDrawers}
              aria-pressed={drawersOpen}
              aria-label={drawersOpen ? 'إغلاق الأدراج' : 'فتح الأدراج'}
            >
              <Rows size={14} weight="bold" aria-hidden="true" />
              <span>{drawersOpen ? 'إغلاق الأدراج' : 'فتح الأدراج'}</span>
            </button>
            <button
              type="button"
              className={autoRotate ? 'is-active' : ''}
              onClick={toggleAutoRotate}
              aria-pressed={autoRotate}
            >
              <ArrowsClockwise size={14} weight="bold" aria-hidden="true" />
              <span>دوران تلقائي</span>
            </button>
          </div>
        </div>
      </section>

      <div className="viewport-camera">
        <p className="viewport-camera__label">
          <Camera size={15} weight="duotone" aria-hidden="true" />
          زاوية العرض
        </p>
        <div className="camera-toggle" role="group" aria-label="زاوية الكاميرا">
          {CAMERA_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={cameraView === option.id ? 'is-active' : ''}
              onClick={() => setCameraView(option.id)}
              aria-pressed={cameraView === option.id}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
