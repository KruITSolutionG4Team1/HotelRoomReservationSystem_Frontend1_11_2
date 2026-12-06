# Shared UI Components

Component interfaces for the StayZen HOTEL shared library. Components are
auto-imported from `app/components/common` (prefix `Common`) unless imported
explicitly, e.g. `<CommonBaseInput />` or `<CommonBaseModal />`.

---

## BaseButton

**Name:** `BaseButton`

**Props**
| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'danger'` | `'primary'` | Visual style |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Padding/text size |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | Native button type |
| `disabled` | `boolean` | `false` | Disables interaction |
| `loading` | `boolean` | `false` | Shows spinner and disables |
| `fullWidth` | `boolean` | `false` | Stretches to container width |

**Events:** `click(event: MouseEvent)` — emitted only when not disabled/loading.

**Slots:** `default` (label), `leading`, `trailing` (hidden while loading).

**Default behavior:** Renders a native `<button>`, `md` size, primary variant.

**Disabled state:** native `disabled`, `opacity-50`, `cursor-not-allowed`.

**Loading state:** disables the button, renders spinner, sets `aria-busy="true"`.

**Example**
```vue
<CommonBaseButton variant="primary" :loading="saving" @click="save">
  Save
</CommonBaseButton>
```

---

## BaseInput

**Name:** `BaseInput`

**Props**
| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `string` | — | Renders `<FormLabel>` |
| `placeholder` | `string` | — | Placeholder text |
| `type` | text/email/number/tel/search/url/date/time/datetime-local/month/week/password | `'text'` | Input type |
| `error` | `string` | — | Error message + invalid border |
| `hint` | `string` | — | Helper text on label |
| `required` | `boolean` | `false` | Required marker |
| `disabled` | `boolean` | `false` | Disables input |
| `loading` | `boolean` | `false` | Spinner + disables |
| `readonly` | `boolean` | `false` | Read-only |
| `autocomplete` | `string` | — | Autocomplete token |

**v-model:** `modelValue: string | number` (default `''`).

**Events:** `focus(event)`, `blur(event)`.

**Slots:** `prefix`, `suffix`.

**Default behavior:** Generates an id, links label, applies `aria-invalid` and
`aria-describedby` when `error` is set, renders `<ValidationMessage>`.

**Disabled state:** grey background, not editable.

**Loading state:** spinner in the suffix area, input disabled.

**Example**
```vue
<CommonBaseInput
  v-model="email"
  label="Email"
  type="email"
  required
  :error="emailError"
/>
```

---

## FormLabel

**Name:** `FormLabel`

**Props:** `forId?` (`string`), `required?` (`boolean`), `disabled?` (`boolean`), `hint?` (`string`).

**Slots:** `default` (label text).

**Default behavior:** Renders `<label :for="forId">`; adds a red `*` when
`required`; shows `hint` on the right.

**Disabled state:** muted text, not-allowed cursor.

**Loading state:** n/a.

---

## ValidationMessage

**Name:** `ValidationMessage`

**Props:** `id?` (`string`), `message?` (`string`).

**Default behavior:** Renders `<p role="alert">` only when `message` is set.

**Example**
```vue
<CommonValidationMessage id="email-error" message="Email is required." />
```

---

## BaseModal

**Name:** `BaseModal`

**Props**
| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `title` | `string` | — | Header title |
| `description` | `string` | — | Header description |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Max width |
| `closeOnBackdrop` | `boolean` | `true` | Close on backdrop click |
| `closeOnEsc` | `boolean` | `true` | Close on Escape |
| `showCloseButton` | `boolean` | `true` | Show header close button |
| `disabled` | `boolean` | `false` | Locks closing |
| `loading` | `boolean` | `false` | Loading overlay + locks closing |

**v-model:** `modelValue: boolean` (open state).

**Events:** `close` — emitted when the modal requests to close.

**Slots:** `default` (body), `header` (scope: `titleId`), `actions` (scope: `close`).

**Default behavior:** Teleports to `body`, locks body scroll, closes on
backdrop/Escape according to props.

**Disabled / Loading:** close button and backdrop/Esc are blocked.

**Example**
```vue
<CommonBaseModal v-model="open" title="Add Room" size="md">
  Content
  <template #actions="{ close }">
    <CommonBaseButton variant="outline" @click="close">Cancel</CommonBaseButton>
  </template>
</CommonBaseModal>
```

---

## ConfirmDialog

**Name:** `ConfirmDialog`

**Props:** `open` (`boolean`), `title` (`string`), `message` (`string`).

**Events:** `confirm`, `cancel`.

**Default behavior:** Wraps `BaseModal`; closing via backdrop/Escape emits
`cancel`; renders Cancel/Confirm buttons in the modal actions slot.

**Disabled / Loading:** n/a (inherits modal behavior).

**Example**
```vue
<CommonConfirmDialog
  :open="confirmOpen"
  title="Delete room"
  message="This cannot be undone."
  @confirm="remove"
  @cancel="confirmOpen = false"
/>
```

---

## BasePagination

**Name:** `BasePagination`

**Props**
| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `totalPages` | `number` | — | Required |
| `totalItems` | `number` | — | Enables range info |
| `pageSize` | `number` | `10` | Items per page |
| `showInfo` | `boolean` | `true` | Show range text |
| `disabled` | `boolean` | `false` | Disables controls |
| `loading` | `boolean` | `false` | Spinner on current page |

**v-model:** `modelValue: number` (current page, default `1`).

**Events:** `change(page: number)`.

**Slots:** `info` (scope: `start`, `end`, `total`), `prev`, `next`.

**Default behavior:** Hides when `totalPages <= 1` (unless showing info);
renders ellipsis windowing; disables previous/next at bounds; sets
`aria-current="page"`.

**Disabled / Loading:** all controls disabled; current page shows spinner.

**Example**
```vue
<CommonBasePagination
  v-model="page"
  :total-pages="12"
  :total-items="115"
  :page-size="10"
  @change="load"
/>
```
