import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { Link } from '../components/Link';
import { icons } from '../assets/icons';
import { RatingLabel } from '../components/RatingLabel';
import { Select } from '../components/Select';
import { MealMarker } from '../components/MealTime';
import { ReviewSlider } from '../components/ReviewSlider';
import { Toast } from '../components/Toast';
import { RATINGS, ratingOf } from '../data/ratings';
import { RECIPES } from '../data/recipes';
import type { DayKey, Feeling, MealTime, RecipeId } from '../data/types';
import { MONTH_SHORT, fromKey, ordinalDay, weekdayName } from '../lib/dates';
import groupPhoto from '../assets/images/group-home-cooking.jpg';
import styles from './LogSheet.module.css';

export interface LogValues {
  feeling: Feeling;
  note?: string;
  photo?: string;
  shared: boolean;
}

interface LogSheetProps {
  name: string;
  recipeId: RecipeId;
  meal: MealTime;
  day: DayKey;
  /** The log being edited (a meal already logged). */
  initial?: Partial<LogValues>;
  onClose: () => void;
  onSave: (values: LogValues) => void;
  /** The saved log was shared: the post goes to the group feed. */
  onShare: (values: LogValues) => void;
  /** "View log" on the saved step. */
  onGoToLog: () => void;
  /** Web: the log fills a side panel, with no dimmed backdrop, drag handle or slide. */
  panel?: boolean;
}

/** A picked photo as a small JPEG data URL, so the log still fits in the saved plans. */
function shrink(file: File, max = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read that photo'));
    };
    img.src = url;
  });
}

/**
 * Figma "Log a meal-2": a bottom sheet that logs one meal. A "Food log" header with the meal and its day,
 * "How was your meal?" on the five-stop slider, a photo and a note, then Save. Saving shows
 * "Saved to your log" (Log a meal-2), from where the meal can be shared as a post (Log a meal-2-2).
 */
export function LogSheet({ name, recipeId, meal, day, initial, onClose, onSave, onShare, onGoToLog, panel }: LogSheetProps) {
  const [step, setStep] = useState<'log' | 'saved' | 'post'>('log');
  /** The post's photo and note are being changed (the edit button on Log a meal-2-2). */
  const [editing, setEditing] = useState(false);
  const [feeling, setFeeling] = useState<Feeling>(initial?.feeling ?? 'okay');
  const [note, setNote] = useState(initial?.note ?? '');
  const [photo, setPhoto] = useState(initial?.photo);
  /** The rating was picked (Figma rating state=complete); reset goes back to the slider. */
  const [rated, setRated] = useState(!!initial?.feeling);
  const [photoError, setPhotoError] = useState('');
  const [closing, setClosing] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const d = fromKey(day);

  const close = (after?: () => void) => {
    setClosing(true);
    setTimeout(() => {
      after?.();
      onClose();
    }, 300);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const pickPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      setPhoto(await shrink(f));
      setPhotoError('');
    } catch {
      setPhotoError("Couldn't read that photo. Try another.");
    }
  };

  const subline = (
    <p className={styles.sub}>
      {MONTH_SHORT[d.getMonth()]}
      <i>·</i>
      {ordinalDay(day)}
      <i>·</i>
      {weekdayName(day)}
    </p>
  );

  // Figma input-section: the photo, then the note
  const inputs = (
  <div className={styles.inputs}>
    {/* Figma recipe-image-container: the upload-button (button- small, outline) over "Add a photo" */}
    <div className={styles.photo}>
      {photo ? (
        <img src={photo} alt="Your meal" />
      ) : (
        <>
          <Button variant="outline" size="sm" className={styles.upload} aria-label="Add a photo" onClick={() => file.current?.click()}>
            <Icon name="plusUpload" size={13.714} />
          </Button>
          <span className={styles.photoHint}>Photo</span>
        </>
      )}
      {photo && (
        <Button variant="outline" size="sm" className={`${styles.upload} ${styles.change}`} aria-label="Change the photo" onClick={() => file.current?.click()}>
          <Icon name="plusUpload" size={13.714} />
        </Button>
      )}
    </div>
    <input ref={file} type="file" accept="image/*" hidden onChange={pickPhoto} />
    {photoError && <p className={styles.error}>{photoError}</p>}
    <textarea className={styles.note} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note" aria-label="Note" />
  </div>
  );

  const values: LogValues = { feeling, note: note.trim() || undefined, photo, shared: initial?.shared ?? false };

  return (
    <div className={`${styles.backdrop} ${closing ? styles.fade : ''} ${panel ? styles.inPanel : ''}`} onClick={(e) => e.target === e.currentTarget && close()}>
      <div className={`${styles.sheet} ${step === 'saved' ? styles.short : ''} ${closing ? styles.out : ''}`} role="dialog" aria-label={`Log ${name}`}>
        {!panel && (
          <div className={styles.drag}>
            <span />
          </div>
        )}
        {step === 'saved' ? (
          <div className={styles.body}>
            <div className={styles.savedHeading}>
              <span className={styles.cheers}>
                <Icon name="cheers" size={29} />
              </span>
              <h2 className={styles.savedTitle}>Saved to your log!</h2>
            </div>
            {/* Figma meal-card (log): picture, the day with the meal's shape, the note, the rating */}
            <div className={styles.logCard}>
              <img className={styles.logImage} src={photo ?? RECIPES[recipeId].thumb} alt="" />
              <div className={styles.logContent}>
                <div className={styles.logText}>
                  <span className={styles.logDay}>
                    <MealMarker meal={meal} size="md" />
                    {MONTH_SHORT[d.getMonth()]} {d.getDate()}
                  </span>
                  {note.trim() && <span className={styles.logNote}>“{note.trim()}”</span>}
                </div>
                <RatingLabel feeling={feeling} text />
              </div>
            </div>
          </div>
        ) : step === 'post' ? (
          <div className={`${styles.body} ${styles.postBody}`}>
            <section className={styles.joining}>
              <span className={styles.kicker}>Join in</span>
              <Select
                fit
                ariaLabel="Choose where to post"
                value="home-cooking"
                options={[
                  {
                    value: 'home-cooking',
                    label: (
                      <span className={styles.groupOption}>
                        <img src={groupPhoto} alt="" width={16} height={16} />
                        Back to home cooking
                      </span>
                    ),
                  },
                ]}
                onChange={() => {}}
              />
            </section>
            {/* The meal being shared: its picture, then name, date and rating */}
            <div className={styles.mealRow}>
              <img className={styles.mealImage} src={RECIPES[recipeId].thumb} alt="" />
              <div className={styles.mealHeader}>
                <div className={styles.mealHeading}>
                  <h2 className={styles.postTitle}>
                    <MealMarker meal={meal} size="md" />
                    {name}
                  </h2>
                  {subline}
                </div>
                <RatingLabel feeling={feeling} size="sm" text className={styles.postRating} />
              </div>
            </div>
            {editing || (!photo && !note.trim()) ? (
              inputs
            ) : (
              <div className={styles.preview}>
                {photo && <img src={photo} alt="Your meal" />}
                {note.trim() && <p>{note.trim()}</p>}
                <div className={styles.previewActions}>
                  <Button variant="outline" size="sm" className={styles.edit} aria-label="Edit the photo and note" onClick={() => setEditing(true)}>
                    <Icon name="editPost" size={13.714} />
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
        <div className={styles.body}>
          <header className={styles.header}>
            <span className={styles.kicker}>Food log</span>
            <div className={styles.titles}>
              <h2 className={styles.title}>
                <MealMarker meal={meal} size="md" />
                {name}
              </h2>
              {subline}
            </div>
          </header>

          <section className={styles.section}>
            <h3 className={styles.question}>How was your meal?</h3>
            {/* Figma rating: default (the rating's name, the slider, the five faces) then complete (face, reset, "Rating logged!") */}
            {rated ? (
              <div className={`${styles.rating} ${styles.ratingDone}`}>
                <button
                  type="button"
                  className={styles.resetButton}
                  aria-label={`${ratingOf(feeling).label}. Rate this meal again`}
                  onClick={() => setRated(false)}
                >
                  <img src={icons.reset24} alt="" width={24} height={24} />
                  <img src={ratingOf(feeling).icon24} alt="" width={24} height={24} />
                </button>
                <Toast variant="succeed" label="Rating added!" />
              </div>
            ) : (
              <div className={styles.rating}>
                <span className={styles.ratingName}>{ratingOf(feeling).label}</span>
                <ReviewSlider
                  key={String(rated)}
                  name={name}
                  size="fill"
                  value={feeling}
                  onSlide={(f) => f && setFeeling(f)}
                  onPick={(f) => {
                    setFeeling(f);
                    setRated(true);
                  }}
                />
                <div className={styles.faces}>
                  {RATINGS.map((r) => (
                    <img key={r.feeling} src={r.icon24} alt={r.label} width={24} height={24} />
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className={styles.section}>
            <h3 className={styles.question}>Add a photo or note</h3>
            {inputs}
          </section>
        </div>
        )}

        <footer className={styles.footer}>
          <div className={styles.save}>
            {step === 'log' && (
              <Button
                variant="default"
                onClick={() => {
                  onSave(values);
                  setStep('saved');
                }}
              >
                Save
              </Button>
            )}
            {step === 'saved' && (
              <>
                {/* Figma Log a meal-2 (17227:23402): both only take you on, so both are links (link- medium) */}
                <Link variant="outline-all" size="md" onClick={() => close(onGoToLog)}>
                  <Icon name="log" size={20} />
                  Go to log
                </Link>
                <Link variant="default" size="md" onClick={() => setStep('post')}>
                  Share to join in
                </Link>
              </>
            )}
            {step === 'post' && (
              <Button
                variant="default"
                onClick={() =>
                  close(() => {
                    onSave({ ...values, shared: true });
                    onShare(values);
                  })
                }
              >
                Share the post
              </Button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
