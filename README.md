# @enhanced-dom/flip

Webcomponent which can be used to flip between two children.

## Demo

The [live demo](docs/index.html) shows a `demo-card` consumer in several modes:

- toggle on click (horizontal and vertical),
- infinite, always turning the same way,
- custom timing via css variables,
- `disabled`,
- hover and focus flipping to a button on the back (and the disabled version of it).


## Usage

```html
<enhanced-dom-flip>
  <div slot="front">Front</div>
  <div slot="back">Back</div>
</enhanced-dom-flip>
```

```ts
import { FlipWebComponent } from '@enhanced-dom/flip'

FlipWebComponent.register()
```

The element sizes itself from its container (`width` / `height` are 100% of the host), and takes the size of the larger face.

## How it works

- **Two slots.** The `front` and `back` slots are rendered into two faces that share one grid cell, so the card is as big as the larger face and no absolute positioning is needed.
- **Hidden backs.** Each face uses `backface-visibility: hidden`, so only the face turned towards the viewer is visible. Slotted content is flattened into its face (no `transform-style: preserve-3d`), which is what makes `backface-visibility` apply to it.
- **No re-render on flip.** Flipping is pure css, the shadow tree is rendered once on connect. Set `--flip-flipped` (a number of half-turns) and the faces rotate to `--flip-flipped * 180deg`: even values show the front, odd values show the back. Toggle `0` <-> `1` to flip back and forth, or increment (`0, 1, 2, ...`) to keep rotating the same way. It is an inherited custom property, so it works on the flip itself or on any ancestor, through shadow roots. The value closest to the flip wins.

```ts
flip.style.setProperty(FlipWebComponent.cssVariables.flipped, '1')
```

## Attributes

| Attribute     | Values                      | Description                                                                                                                                                  |
| ------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `orientation` | `horizontal` (default), `vertical` | Axis the card rotates around. Unknown values fall back to `horizontal`.                                                                                |
| `disabled`    | boolean attribute           | Pins the card to the front face, ignoring `--flip-flipped`, and removes the transition (it snaps back, it does not freeze on the current face). |

`orientation` and `disabled` are also available as properties (`element.orientation`, `element.disabled`) which reflect to the attributes.

## Css variables

Set them on the element, or on any ancestor (they inherit through shadow roots).

| Variable                        | Default  | Description                                                     |
| ------------------------------- | -------- | --------------------------------------------------------------- |
| `--flip-flipped`                | `0`      | Number of half-turns, see above.                          |
| `--flip-duration-front-to-back` | `0.6s`   | Transition duration when heading towards the back (odd values). |
| `--flip-duration-back-to-front` | `0.6s`   | Transition duration when heading towards the front (even values). |
| `--flip-timing-function`        | `ease`   | Transition timing function.                                     |
| `--flip-perspective`            | `62.5rem` | Perspective of the rotation.                                    |

They are also exposed, typed, as `FlipWebComponent.cssVariables`.

## Parts and slots

- Parts: `container`, `front`, `back` (`FlipWebComponent.parts`), for styling from outside with `::part()`.
- Slots: `front`, `back` (`FlipWebComponent.slots`).

## Disabling and styling slotted content

`disabled` only affects the flip itself. The parent owns that state (it sets the attribute and drives the css variable), so it is also the right place to react to it, for example dim a slotted back button with `:host([disabled]) ::slotted([slot='back'])` and set the button's real `disabled` property. The flip exposes no extra variable for this.

