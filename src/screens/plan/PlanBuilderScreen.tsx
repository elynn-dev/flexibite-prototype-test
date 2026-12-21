import { useCallback, useState } from 'react';
import { DatePicker } from '../../overlays/assistant/DatePicker';
import { Button } from '../../components/Button';
import { OverlayHeader } from '../../components/Controls';
import { Icon } from '../../components/Icon';
import { SelectedDate } from '../../components/SelectedDate';
import { ChooseRecipe } from './ChooseRecipe';
import type { DayKey, MealTime, RecipeId } from '../../data/types';
import { usePlanner, usePlannerDispatch } from '../../state/PlannerContext';
import { draftTypes } from '../../state/plannerReducer';
import styles from './Plan.module.css';

/** Create a plan, step 2 (Figma "Choosing dates-10/11"): search for and pick a recipe. */
export function PlanBuilderScreen() {
  const planner = usePlanner();
  const { draft } = planner;
  const dispatch = usePlannerDispatch();
  const [picking, setPicking] = useState(false);
  const closePicker = useCallback(() => setPicking(false), []);

  const removeChip = (day: DayKey, meal: MealTime) => {
    const types = draftTypes(draft, day);
    if (types.length > 1) {
      dispatch({ type: 'updateDraft', draft: { types: { ...draft.types, [day]: types.filter((t) => t !== meal) } } });
    } else {
      const nextTypes = { ...draft.types };
      delete nextTypes[day];
      dispatch({ type: 'updateDraft', draft: { dates: draft.dates.filter((d) => d !== day), types: nextTypes } });
    }
  };

  const choose = (id: RecipeId) => {
    dispatch({ type: 'updateDraft', draft: { recipeId: id, removedRows: [], removedNeeds: [] } });
    dispatch({ type: 'openRecipe', recipeId: id, returnTo: 'build', mode: 'plan' });
  };

  return (
    <section className={styles.screen} aria-label="Plan builder">
      <div className={styles.scroll}>
        <OverlayHeader
          onBack={() => dispatch({ type: 'navigate', screen: draft.from ?? 'edit' })}
          onClose={() => dispatch({ type: 'navigate', screen: 'home' })}
        />
        <div className={styles.chipRow}>
          <Button
            variant="default"
            className={styles.calendarButton}
            aria-label="Edit dates"
            onClick={() => (draft.from ? setPicking(true) : dispatch({ type: 'navigate', screen: 'edit' }))}
          >
            <Icon name="calendar" size={20} />
          </Button>
          <div className={`${styles.chips} hide-scrollbar`}>
            {[...draft.dates].sort().flatMap((day) =>
              draftTypes(draft, day).map((meal) => (
                <SelectedDate key={`${day}|${meal}`} day={day} meal={meal} state="new"
                  taken={draftTypes(draft, day).filter((t) => t !== meal)}
                  onRemove={() => removeChip(day, meal)}
                  onChangeMeal={(to) =>
                    dispatch({ type: 'updateDraft', draft: { types: { ...draft.types, [day]: [...new Set(draftTypes(draft, day).map((t) => (t === meal ? to : t)))] } } })
                  }
                />
              )),
            )}
          </div>
        </div>

        <ChooseRecipe onChoose={choose} />
      </div>
      {picking && (
        <DatePicker
          onClose={closePicker}
          onPick={(day, meal) => {
            setPicking(false);
            dispatch({ type: 'updateDraft', draft: { dates: [...new Set([...draft.dates, day])], types: { ...draft.types, [day]: [meal] } } });
          }}
        />
      )}
    </section>
  );
}
