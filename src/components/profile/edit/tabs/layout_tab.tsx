import { utility_classes } from '../../../../styles/utils.stylex.js';
import { profile_classes } from '../../../../styles/profiles.stylex.js';
import { card_classes } from '../../../../styles/cards.stylex.js';
import { button_classes } from '../../../../styles/buttons.stylex.js';
import { form_classes } from '../../../../styles/forms.stylex.js';
import { section_types } from '../../../../api/profile.js';
import type { SectionType } from '../../../../api/profile.js';
import { FloatingInput } from '../../../ui/floating_input.tsx';
import { section_title } from '../../../../utils/profiles.ts';
import { ArrowDownIcon, ArrowUpIcon, ChevronRight, EyeIcon, EyeOffIcon } from '../../../ui/icons.tsx';
import type { ProfileDraft } from '../use_profile_draft.ts';

export function LayoutTab({ draft }: { draft: ProfileDraft }) {
  const disabled = draft.locked || draft.busy;

  return (
    <section className={`card ${card_classes.card}`} aria-labelledby="profile-edit-layout-heading">
      <h3 id="profile-edit-layout-heading" className={profile_classes.edit_section_heading}>
        Page layout
      </h3>
      <p className={profile_classes.edit_section_lead}>
        Which sections appear on your public profile and in what order
      </p>
      {draft.section_rows.map(({ id, section }, index) => (
        <details className={`card compact ${profile_classes.edit_layout_block} ${card_classes.compact}`} key={id}>
          <summary
            className={`row spread profile_section_summary ${profile_classes.section_summary} ${utility_classes.spread} ${utility_classes.row}`}
          >
            <span className={`row${section.visible ? '' : ' muted'} ${utility_classes.row} ${section.visible ? '' : utility_classes.muted}`}>
              <span className={`row profile_section_chevron ${utility_classes.row}`}>
                <ChevronRight />
              </span>
              {section.visible ? <EyeIcon /> : <EyeOffIcon />}
              <strong>{section_title(section.type)}</strong>
            </span>
            <span className={`row tight ${utility_classes.tight} ${utility_classes.row}`} onClick={(event) => event.preventDefault()}>
              <button
                type="button"
                className="compact ghost"
                disabled={disabled || index === 0}
                aria-label={`Move ${section_title(section.type)} up`}
                title="Move up"
                onClick={() => draft.move_section(index, -1)}
              >
                <ArrowUpIcon />
              </button>
              <button
                type="button"
                className="compact ghost"
                disabled={disabled || index === draft.section_rows.length - 1}
                aria-label={`Move ${section_title(section.type)} down`}
                title="Move down"
                onClick={() => draft.move_section(index, 1)}
              >
                <ArrowDownIcon />
              </button>
              <button
                type="button"
                className="compact ghost"
                disabled={disabled}
                aria-label={`${section.visible ? 'Hide' : 'Show'} ${section_title(section.type)}`}
                title={section.visible ? 'Hide' : 'Show'}
                onClick={() => draft.update_section(id, { visible: !section.visible })}
              >
                {section.visible ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </span>
          </summary>
          <div>
            <FloatingInput
              id={`section_title_${id}`}
              label="Title"
              disabled={disabled}
              type="text"
              maxLength={60}
              value={typeof section.config?.title === 'string' ? section.config.title : section.title ?? ''}
              onChange={(event) =>
                draft.update_section(id, {
                  title: event.target.value,
                  config: { ...section.config, title: event.target.value },
                })
              }
            />
            {section.type === 'supporters' && (
              <label className={`checkbox-row ${form_classes.checkbox_row}`}>
                <input
                  type="checkbox"
                  disabled={disabled}
                  checked={section.config?.include_shop !== false}
                  onChange={(event) =>
                    draft.update_section(id, { config: { ...section.config, include_shop: event.target.checked } })
                  }
                />
                Include shop customers (sans refunds)
              </label>
            )}
            <div className={`btn-row mt-2 ${button_classes.row} ${utility_classes.row} ${utility_classes.mt_2}`}>
              <button
                type="button"
                className="secondary"
                disabled={disabled}
                onClick={() => draft.set_section_rows((previous) => previous.filter((row) => row.id !== id))}
              >
                Remove section
              </button>
            </div>
          </div>
        </details>
      ))}
      <div className={profile_classes.edit_field_stack}>
        <div>
          <label htmlFor="new_section" className={profile_classes.edit_field_label}>
            New section
          </label>
          <select
            id="new_section"
            disabled={disabled}
            value={draft.section_type}
            onChange={(event) => draft.set_section_type(event.target.value as SectionType)}
          >
            {section_types.map((type) => (
              <option key={type} value={type}>
                {section_title(type)}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="secondary" disabled={disabled} onClick={draft.add_section}>
          Add section
        </button>
      </div>
    </section>
  );
}