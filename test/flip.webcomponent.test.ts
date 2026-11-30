import { FlipWebComponent, FlipOrientation } from '../src'

const mount = (html = '') => {
  const element = new FlipWebComponent()
  element.innerHTML = html
  document.body.append(element)
  return element
}

const queryPart = (element: Element, part: string) => element.shadowRoot?.querySelector(`*::part(${part})`)

describe('FlipWebComponent', () => {
  beforeAll(() => {
    FlipWebComponent.register()
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('FLIP_TESTS-1: registration is idempotent', () => {
    expect(() => FlipWebComponent.register()).not.toThrow()
    expect(window.customElements.get(FlipWebComponent.tag)).toBe(FlipWebComponent)
  })

  it('FLIP_TESTS-2: elements created from markup are upgraded', () => {
    document.body.innerHTML = `<${FlipWebComponent.tag}></${FlipWebComponent.tag}>`
    expect(document.body.firstElementChild).toBeInstanceOf(FlipWebComponent)
  })

  it('FLIP_TESTS-3: renders a front and a back face inside the container part', () => {
    const element = mount()
    const container = queryPart(element, FlipWebComponent.parts.CONTAINER)
    expect(container).toBeTruthy()
    expect(queryPart(element, FlipWebComponent.parts.FRONT)?.parentNode).toBe(container)
    expect(queryPart(element, FlipWebComponent.parts.BACK)?.parentNode).toBe(container)
  })

  it('FLIP_TESTS-4: each face exposes the matching named slot', () => {
    const element = mount()
    expect(queryPart(element, FlipWebComponent.parts.FRONT)?.querySelector('slot')?.getAttribute('name')).toBe(FlipWebComponent.slots.FRONT)
    expect(queryPart(element, FlipWebComponent.parts.BACK)?.querySelector('slot')?.getAttribute('name')).toBe(FlipWebComponent.slots.BACK)
  })

  it('FLIP_TESTS-5: slotted children stay in the light DOM', () => {
    const element = mount('<div slot="front">front content</div><div slot="back">back content</div>')
    expect(element.querySelector('[slot="front"]')?.textContent).toBe('front content')
    expect(element.querySelector('[slot="back"]')?.textContent).toBe('back content')
    expect(element.shadowRoot?.querySelector('[slot]')).toBeNull()
  })

  it('FLIP_TESTS-6: the stylesheet is rendered only once, even when re-attached', () => {
    const element = mount()
    element.remove()
    document.body.append(element)
    expect(element.shadowRoot?.querySelectorAll('style')).toHaveLength(1)
    expect(element.shadowRoot?.querySelectorAll('*::part(container)')).toHaveLength(1)
  })

  it('FLIP_TESTS-7: orientation defaults to horizontal and falls back to it for unknown values', () => {
    const element = mount()
    expect(element.orientation).toBe(FlipOrientation.HORIZONTAL)
    element.setAttribute('orientation', 'diagonal')
    expect(element.orientation).toBe(FlipOrientation.HORIZONTAL)
  })

  it('FLIP_TESTS-8: orientation property reflects to the attribute styled by :host([orientation])', () => {
    const element = mount()
    element.orientation = FlipOrientation.VERTICAL
    expect(element.getAttribute('orientation')).toBe(FlipOrientation.VERTICAL)
    expect(element.orientation).toBe(FlipOrientation.VERTICAL)
  })

  it('FLIP_TESTS-10: disabled property reflects to the attribute styled by :host([disabled])', () => {
    const element = mount()
    expect(element.disabled).toBe(false)
    element.disabled = true
    expect(element.hasAttribute('disabled')).toBe(true)
    element.disabled = false
    expect(element.hasAttribute('disabled')).toBe(false)
  })

  it('FLIP_TESTS-9: flipping through the css variable does not re-render the shadow tree', () => {
    const element = mount()
    const front = queryPart(element, FlipWebComponent.parts.FRONT)
    element.style.setProperty(FlipWebComponent.cssVariables.flipped, '1')
    expect(queryPart(element, FlipWebComponent.parts.FRONT)).toBe(front)
  })
})
