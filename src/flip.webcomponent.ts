import { WebcomponentRenderer, type IRenderingEngine } from '@enhanced-dom/webcomponent'
import { STYLESHEET_ATTRIBUTE_NAME } from '@enhanced-dom/css'

import * as styles from './flip.webcomponent.pcss'
import { Parts, Slots } from './flip.selectors'

export enum FlipOrientation {
  HORIZONTAL = 'horizontal',
  VERTICAL = 'vertical',
}

export interface FlipWebComponentAttributes {
  orientation?: FlipOrientation
  disabled?: boolean
}

/**
 * The flip state lives in the `--flip-flipped` css variable (see `cssVariables`), so the parent controls it without
 * touching this element's API. Orientation is handled purely in css (`:host([orientation])`), hence no re-render on change.
 */
export class FlipWebComponent extends HTMLElement {
  static tag = 'enhanced-dom-flip'
  static identifier = 'urn:enhanced-dom:flip'
  static orientations = FlipOrientation
  static parts = Parts
  static slots = Slots

  static cssVariables = {
    flipped: styles.variablesFlipFlipped,
    durationFrontToBack: styles.variablesFlipDurationFrontToBack,
    durationBackToFront: styles.variablesFlipDurationBackToFront,
    timingFunction: styles.variablesFlipTimingFunction,
    perspective: styles.variablesFlipPerspective,
  } as const

  static template = () => [
    {
      tag: 'style',
      attributes: {
        [STYLESHEET_ATTRIBUTE_NAME]: FlipWebComponent.tag,
      },
      children: [{ content: styles.css }],
    },
    {
      tag: 'div',
      attributes: {
        class: styles.flipper,
        part: FlipWebComponent.parts.CONTAINER,
      },
      children: [
        {
          tag: 'div',
          attributes: { class: `${styles.face} ${styles.front}`, part: FlipWebComponent.parts.FRONT },
          children: [{ tag: 'slot', attributes: { name: FlipWebComponent.slots.FRONT } }],
        },
        {
          tag: 'div',
          attributes: { class: `${styles.face} ${styles.back}`, part: FlipWebComponent.parts.BACK },
          children: [{ tag: 'slot', attributes: { name: FlipWebComponent.slots.BACK } }],
        },
      ],
    },
  ]

  static register = () => {
    if (!window.customElements.get(FlipWebComponent.tag)) {
      window.customElements.define(FlipWebComponent.tag, FlipWebComponent)
    }
  }

  static renderer: IRenderingEngine = new WebcomponentRenderer('@enhanced-dom/FlipWebComponent', FlipWebComponent.template)

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }

  connectedCallback() {
    this.render()
  }

  render() {
    if (this.shadowRoot) {
      FlipWebComponent.renderer.render(this.shadowRoot)
    }
  }

  get orientation(): FlipOrientation {
    return this.getAttribute('orientation') === FlipOrientation.VERTICAL ? FlipOrientation.VERTICAL : FlipOrientation.HORIZONTAL
  }

  set orientation(newOrientation: FlipOrientation) {
    this.setAttribute('orientation', newOrientation)
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled')
  }

  set disabled(value: boolean) {
    this.toggleAttribute('disabled', value)
  }
}
