import { CardWebComponent, FlipMode } from './card.webcomponent'
import { FlipOrientation } from '../src'
import './demo.styles.css'

CardWebComponent.register()

const html = String.raw
const root = document.getElementById('root')
if (root) {
  root.innerHTML = html`
    <main class="demo">
      <demo-card heading="Horizontal" description="Toggles --flip-flipped between 0 and 1">
        <span slot="front">Horizontal — front (click me)</span>
        <span slot="back">Horizontal — back</span>
      </demo-card>
      <demo-card heading="Vertical" orientation="${FlipOrientation.VERTICAL}" description='Same, with orientation="vertical"'>
        <span slot="front">Vertical — front (click me)</span>
        <span slot="back">Vertical — back</span>
      </demo-card>
      <demo-card heading="Infinite" mode="${FlipMode.INFINITE}" description="Increments --flip-flipped, always turning the same way">
        <span slot="front">Infinite — front (click me)</span>
        <span slot="back">Infinite — back</span>
      </demo-card>
      <demo-card heading="Custom timing" class="slow" description="Slow to the back, fast to the front, bouncy easing">
        <span slot="front">Custom timing — front (click me)</span>
        <span slot="back">Custom timing — back</span>
      </demo-card>
      <demo-card heading="Disabled" disabled description="disabled attribute: pinned to the front, clicks ignored">
        <span slot="front">Disabled — front (click me)</span>
        <span slot="back">Disabled — back</span>
      </demo-card>
      <demo-card heading="Hover + button" mode="${FlipMode.HOVER}" description="Hover flips to a button on the back; disabled styles it">
        <span slot="front">Hover me</span>
        <button slot="back" type="button">Click the button</button>
      </demo-card>
      <demo-card heading="Hover disabled" mode="${FlipMode.HOVER}" disabled description="Same, disabled: no flip, button disabled">
        <span slot="front">Hover me (disabled)</span>
        <button slot="back" type="button">Click the button</button>
      </demo-card>
    </main>
  `
}
