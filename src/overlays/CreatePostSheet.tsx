import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Controls';
import { Chip } from '../components/Chip';
import { Icon } from '../components/Icon';
import { MealMarker } from '../components/MealTime';
import { RatingLabel } from '../components/RatingLabel';
import { Select } from '../components/Select';
import { RECIPES } from '../data/recipes';
import type { DayKey, Feeling, MealTime, RecipeId } from '../data/types';
import { MONTH_SHORT, TODAY, fromKey, ordinalDay, weekdayName } from '../lib/dates';
import { usePlanner, usePlannerDispatch } from '../state/PlannerContext';
import groupPhoto from '../assets/images/group-home-cooking.jpg';
import logStyles from './LogSheet.module.css';
import styles from './CreatePostSheet.module.css';

type Group = 'general' | 'home-cooking';
interface Picked {
  day: DayKey;
  meal: MealTime;
  recipeId: RecipeId;
  feeling?: Feeling;
}
type Filter = MealTime | 'all';
type Order = 'recent' | 'oldest';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
];
const ORDERS: { value: Order; label: string }[] = [
  { value: 'recent', label: 'Recent' },
  { value: 'oldest', label: 'Oldest' },
];

const dayLabel = (day: DayKey) => {
  const d = fromKey(day);
  return `${day === TODAY ? 'Today' : weekdayName(day).slice(0, 3)}, ${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
};

/** A picked photo as a small JPEG data URL, so the post still fits in the saved plans. */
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
 * Figma "Create a post" (17407:25740 → 25786 → 25858 → 25923 → 26112 → 26284 → 26426): a bottom sheet that
 * starts from the Join-in "+" or the group's new-post button. Pick a group, optionally bring a meal from the
 * meal history, add a photo or note, Post. Then "Posted to your group!" with See post.
 */
export function CreatePostSheet({ onClose, web }: { onClose: () => void; /** Web: a centred dialog over the page, not a bottom sheet. */ web?: boolean }) {
  const { plans } = usePlanner();
  const dispatch = usePlannerDispatch();
  const [step, setStep] = useState<'compose' | 'history' | 'posted'>('compose');
  const [group, setGroup] = useState<Group | null>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [draftPick, setDraftPick] = useState<Picked | null>(null);
  const [photo, setPhoto] = useState<string>();
  const [note, setNote] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [order, setOrder] = useState<Order>('recent');
  const [closing, setClosing] = useState(false);
  const [posted, setPosted] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  /** The post goes to the feed once, when See post is tapped or the sheet is closed after posting. */
  const commit = () => {
    if (!posted || !group) return;
    dispatch({
      type: 'addPost',
      post: { id: String(Date.now()), group, recipeId: picked?.recipeId, meal: picked?.meal, day: picked?.day, feeling: picked?.feeling, note: note.trim() || undefined, photo, at: Date.now() },
    });
  };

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

  const days = Object.entries(plans)
    .filter(([day]) => day <= TODAY)
    .map(([day, meals]) => ({ day, meals: meals.filter((m) => m.done && (filter === 'all' || m.meal === filter)) }))
    .filter((d) => d.meals.length > 0)
    .sort((a, b) => (order === 'recent' ? b.day.localeCompare(a.day) : a.day.localeCompare(b.day)));

  const canPost = !!group && (!!photo || !!note.trim() || !!picked);
  const sameMeal = (a: Picked | null, day: DayKey, meal: MealTime, recipeId: RecipeId) => !!a && a.day === day && a.meal === meal && a.recipeId === recipeId;

  const groupSelect = (
    <Select<Group>
      fit
      ariaLabel="Select a group"
      value={group}
      placeholder="Select a group"
      options={[
        { value: 'general', label: 'General' },
        {
          value: 'home-cooking',
          label: (
            <span className={logStyles.groupOption}>
              <img src={groupPhoto} alt="" width={16} height={16} />
              Back to home cooking
            </span>
          ),
        },
      ]}
      onChange={setGroup}
    />
  );

  const d = picked ? fromKey(picked.day) : null;

  return (
    <div className={`${logStyles.backdrop} ${closing ? logStyles.fade : ''} ${web ? styles.web : ''}`} onClick={(e) => e.target === e.currentTarget && close(commit)}>
      <div className={`${logStyles.sheet} ${web ? styles.sheet : ''} ${step !== 'history' ? logStyles.short : ''} ${closing ? logStyles.out : ''}`} role="dialog" aria-label="Create a post">
        {!web && (
          <div className={logStyles.drag}>
            <span />
          </div>
        )}

        {step === 'compose' && (
          <>
            <div className={`${logStyles.body} ${logStyles.postBody}`}>
              <section className={logStyles.joining}>
                <span className={logStyles.kicker}>Join in</span>
                <div className={styles.group}>
                  {groupSelect}
                  {group && (
                    <Button variant="outline" size="sm" className={styles.history} onClick={() => { setDraftPick(picked); setStep('history'); }}>
                      <span>Bring meal history</span>
                      <Icon name="import16" size={16} />
                    </Button>
                  )}
                </div>
              </section>

              {picked && d && (
                <div className={styles.mealRow}>
                  <img className={logStyles.mealImage} src={RECIPES[picked.recipeId].thumb} alt="" />
                  <div className={logStyles.mealHeader}>
                    <div className={logStyles.mealHeading}>
                      <h2 className={logStyles.postTitle}>
                        <MealMarker meal={picked.meal} size="md" />
                        {RECIPES[picked.recipeId].name}
                      </h2>
                      <p className={logStyles.sub}>
                        {MONTH_SHORT[d.getMonth()]}
                        <i>·</i>
                        {ordinalDay(picked.day)}
                        <i>·</i>
                        {weekdayName(picked.day)}
                      </p>
                    </div>
                    {picked.feeling && <RatingLabel feeling={picked.feeling} size="sm" text className={logStyles.postRating} />}
                  </div>
                </div>
              )}

              <div className={logStyles.inputs}>
                <div className={logStyles.photo}>
                  {photo ? (
                    <img src={photo} alt="Your photo" />
                  ) : (
                    <>
                      <Button variant="outline" size="sm" className={logStyles.upload} aria-label="Add a photo" onClick={() => file.current?.click()}>
                        <Icon name="plusUpload" size={13.714} />
                      </Button>
                      <span className={logStyles.photoHint}>Add a photo</span>
                    </>
                  )}
                  {photo && (
                    <Button variant="outline" size="sm" className={`${logStyles.upload} ${logStyles.change}`} aria-label="Change the photo" onClick={() => file.current?.click()}>
                      <Icon name="plusUpload" size={13.714} />
                    </Button>
                  )}
                </div>
                <input ref={file} type="file" accept="image/*" hidden onChange={pickPhoto} />
                {photoError && <p className={logStyles.error}>{photoError}</p>}
                <textarea className={logStyles.note} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note" aria-label="Note" />
              </div>
            </div>
            <footer className={logStyles.footer}>
              <div className={logStyles.save}>
                <Button
                  variant="default"
                  disabled={!canPost}
                  onClick={() => {
                    setPosted(true);
                    setStep('posted');
                  }}
                >
                  Post
                </Button>
              </div>
            </footer>
          </>
        )}

        {step === 'history' && (
          <>
            <div className={logStyles.body}>
              <div className={styles.historyTop}>
                <button type="button" aria-label="Close meal history" className={styles.remove} style={{ margin: 0 }} onClick={() => setStep('compose')}>
                  <Icon name="close" size={24} />
                </button>
              </div>
              <div className={styles.historyTools}>
                <Select<Filter> fit ariaLabel="Meals to show" value={filter} options={FILTERS} onChange={setFilter} />
                <Select<Order> fit icon="orderDescending" ariaLabel="Order" value={order} options={ORDERS} onChange={setOrder} />
              </div>
              {days.length === 0 && <p className={styles.empty}>No meals logged yet.</p>}
              <div className={styles.historyList}>
                {days.map(({ day, meals }) => (
                  <section key={day} className={styles.day}>
                    <h3 className={styles.dayLabel}>{dayLabel(day)}</h3>
                    {meals.map((m, i) => (
                      <div key={`${m.meal}${m.recipeId}${i}`} className={styles.item}>
                        <Checkbox
                          label={`Bring ${RECIPES[m.recipeId].name}`}
                          checked={sameMeal(draftPick, day, m.meal, m.recipeId)}
                          onChange={() => setDraftPick(sameMeal(draftPick, day, m.meal, m.recipeId) ? null : { day, meal: m.meal, recipeId: m.recipeId, feeling: m.feeling })}
                        />
                        <img className={logStyles.logImage} src={m.photo ?? RECIPES[m.recipeId].thumb} alt="" />
                        <div className={logStyles.logContent} style={{ borderBottom: 0 }}>
                          <div className={logStyles.logText}>
                            <span className={logStyles.logDay}>
                              <MealMarker meal={m.meal} size="md" />
                              {RECIPES[m.recipeId].name}
                            </span>
                            <span className={logStyles.logNote}>{m.note ? `\u201c${m.note}\u201d` : m.feeling ? '' : 'Not rated'}</span>
                          </div>
                          {m.feeling && <RatingLabel feeling={m.feeling} text />}
                        </div>
                      </div>
                    ))}
                  </section>
                ))}
              </div>
            </div>
            <footer className={`${logStyles.footer} ${styles.historyFooter}`}>
              {draftPick && (
                <Chip
                  type="info"
                  className={styles.chosen}
                  label={`${dayLabel(draftPick.day).split(', ')[1]}, ${RECIPES[draftPick.recipeId].name}`}
                  rightIcon={
                    <button type="button" className={styles.chipClose} aria-label="Remove the chosen meal" onClick={() => setDraftPick(null)}>
                      <Icon name="close12" size={12} />
                    </button>
                  }
                />
              )}
              <div className={logStyles.save}>
                <Button
                  variant="default"
                  onClick={() => {
                    setPicked(draftPick);
                    setStep('compose');
                  }}
                >
                  Done
                </Button>
              </div>
            </footer>
          </>
        )}

        {step === 'posted' && (
          <>
            <div className={logStyles.body}>
              <div className={logStyles.savedHeading}>
                <span className={logStyles.cheers}>
                  <Icon name="cheers" size={29} />
                </span>
                <h2 className={logStyles.savedTitle}>Posted to your group!</h2>
              </div>
              <div className={logStyles.logCard}>
                {(photo || picked) && <img className={logStyles.logImage} src={photo ?? (picked ? RECIPES[picked.recipeId].thumb : undefined)} alt="" />}
                <div className={logStyles.logContent}>
                  <div className={logStyles.logText}>
                    <span className={logStyles.logDay}>
                      {picked && <MealMarker meal={picked.meal} size="md" />}
                      {picked && d ? `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}` : `${MONTH_SHORT[fromKey(TODAY).getMonth()]} ${fromKey(TODAY).getDate()}`}
                    </span>
                    {note.trim() && <span className={logStyles.logNote}>“{note.trim()}”</span>}
                  </div>
                  {picked?.feeling && <RatingLabel feeling={picked.feeling} text />}
                </div>
              </div>
            </div>
            <footer className={logStyles.footer}>
              <div className={logStyles.save}>
                <Button variant="default" onClick={() => close(commit)}>
                  See post
                </Button>
              </div>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
