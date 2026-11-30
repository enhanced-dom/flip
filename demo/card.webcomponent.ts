import { WebcomponentRenderer, type IRenderingEngine } from '@enhanced-dom/webcomponent'
import { STYLESHEET_ATTRIBUTE_NAME } from '@enhanced-dom/css'

import { FlipWebComponent, FlipOrientation } from '../src'
import * as styles from './card.webcomponent.pcss'

export enum FlipMode {
  TOGGLE = 'toggle',
  INFINITE = 'infinite',
  HOVER = 'hover',
}

interface CardWebComponentAttributes {
  heading?: string | null
  description?: string | null
  orientation?: string | null
  disabled?: boolean
}

/**
 * Demo consumer of `enhanced-dom-flip`: it owns the flip state and only ever communicates it through the css variable.
 * Its own `front` / `back` slots are forwarded into the flip's slots.
 */
export class CardWebComponent extends HTMLElement {
  static get observedAttributes() {
    return ['heading', 'description', 'orientation', 'disabled']
  }

  static tag = 'demo-card'
  static modes = FlipMode

  static template = ({ heading, description, orientation, disabled }: CardWebComponentAttributes = {}) => [
    {
      tag: 'style',
      attributes: { [STYLESHEET_ATTRIBUTE_NAME]: CardWebComponent.tag },
      children: [{ content: styles.css }],
    },
    { tag: 'h3', attributes: { class: styles.heading }, children: [{ content: heading ?? '' }] },
    {
      tag: FlipWebComponent.tag,
      attributes: {
        class: styles.flip,
        orientation: orientation === FlipOrientation.VERTICAL ? FlipOrientation.VERTICAL : FlipOrientation.HORIZONTAL,
        disabled: disabled ? '' : undefined,
      },
      children: [
        {
          tag: 'div',
          attributes: { slot: FlipWebComponent.slots.FRONT, class: `${styles.face} ${styles.front}` },
          children: [{ tag: 'slot', attributes: { name: FlipWebComponent.slots.FRONT } }],
        },
        {
          tag: 'div',
          attributes: { slot: FlipWebComponent.slots.BACK, class: `${styles.face} ${styles.back}` },
          children: [{ tag: 'slot', attributes: { name: FlipWebComponent.slots.BACK } }],
        },
      ],
    },
    { tag: 'small', children: [{ content: description ?? '' }] },
  ]

  static register = () => {
    FlipWebComponent.register()
    if (!window.customElements.get(CardWebComponent.tag)) {
      window.customElements.define(CardWebComponent.tag, CardWebComponent)
    }
  }

  static renderer: IRenderingEngine<CardWebComponentAttributes> = new WebcomponentRenderer(
    'demo/CardWebComponent',
    CardWebComponent.template,
  )

  private _flipped = 0

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }

  get mode(): FlipMode {
    const mode = this.getAttribute('mode')
    return mode === FlipMode.INFINITE || mode === FlipMode.HOVER ? mode : FlipMode.TOGGLE
  }

  private _handleClick = () => {
    if (this.hasAttribute('disabled') || this.mode === FlipMode.HOVER) {
      return
    }
    this._flipped = this.mode === FlipMode.INFINITE ? this._flipped + 1 : 1 - this._flipped
    this._applyFlipped()
  }

  // hover mode: the host box never rotates, so enter/leave on it is stable while the faces turn.
  // focus is tracked separately so tabbing to the (initially hidden) back content flips the card to reveal it
  private _hovered = false
  private _focused = false

  private _handleHoverOrFocus = (event: Event) => {
    if (event.type === 'mouseenter' || event.type === 'mouseleave') {
      this._hovered = event.type === 'mouseenter'
    } else {
      this._focused = event.type === 'focusin'
    }
    if (this.hasAttribute('disabled') || this.mode !== FlipMode.HOVER) {
      return
    }
    this._flipped = this._hovered || this._focused ? 1 : 0
    this._applyFlipped()
  }

  // set on the inner flip rather than on the host, so we don't overwrite the consumer's inline styles
  private _applyFlipped() {
    const flip = this.shadowRoot?.querySelector(FlipWebComponent.tag)
    if (flip instanceof HTMLElement) {
      flip.style.setProperty(FlipWebComponent.cssVariables.flipped, this._flipped.toString())
    }
  }

  render() {
    if (!this.shadowRoot) {
      return
    }
    CardWebComponent.renderer.render(this.shadowRoot, {
      heading: this.getAttribute('heading'),
      description: this.getAttribute('description'),
      orientation: this.getAttribute('orientation'),
      disabled: this.hasAttribute('disabled'),
    })
    this._applyFlipped()
    // the slotted back content is the consumer's, so mirror our disabled state onto it for real button semantics
    const back = this.querySelector(`[slot="${FlipWebComponent.slots.BACK}"]`)
    if (back instanceof HTMLButtonElement) {
      back.disabled = this.hasAttribute('disabled')
    }
  }

  connectedCallback() {
    this.addEventListener('click', this._handleClick)
    this.addEventListener('mouseenter', this._handleHoverOrFocus)
    this.addEventListener('mouseleave', this._handleHoverOrFocus)
    this.addEventListener('focusin', this._handleHoverOrFocus)
    this.addEventListener('focusout', this._handleHoverOrFocus)
    this.render()
  }

  disconnectedCallback() {
    this.removeEventListener('click', this._handleClick)
    this.removeEventListener('mouseenter', this._handleHoverOrFocus)
    this.removeEventListener('mouseleave', this._handleHoverOrFocus)
    this.removeEventListener('focusin', this._handleHoverOrFocus)
    this.removeEventListener('focusout', this._handleHoverOrFocus)
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null) {
    if (oldValue !== newValue && this.isConnected) {
      this.render()
    }
  }
}
