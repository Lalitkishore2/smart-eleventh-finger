import { CPU, AVRIOPort, AVRADC, AVRUSART, adcConfig, portBConfig, portDConfig, usart0Config, avrInstruction } from 'avr8js'

export function decode(line) {
  const match = /^H([01])([01])([01])(\d{3})([01])$/.exec(line.trim())
  if (!match || +match[4] > 100) return null
  return {touch: match[1]==='1', paddle: match[2]==='1', wet: match[3]==='1',
    force:+match[4], ready:match[5]==='1'}
}

export function emulate(image, threshold, samples, receive) {
  const bytes = image.slice()
  const offset = bytes.findIndex((v,i)=>v===173 && bytes[i+1]===114 && bytes[i+4]===182)
  if (offset<0) throw Error('Firmware configuration missing')
  bytes.set([threshold,samples], offset+2)
  const cpu = new CPU(new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.length/2))
  const inputs = new AVRIOPort(cpu, portDConfig)
  new AVRIOPort(cpu, portBConfig)
  const adc = new AVRADC(cpu, adcConfig)
  const uart = new AVRUSART(cpu, usart0Config, 16000000)
  uart.onLineTransmit = receive
  return (pins, ms) => {
    for (const [pin,key] of [[2,'touch'],[3,'paddle'],[4,'wet']]) inputs.setPin(pin,!pins[key])
    adc.channelValues[0] = pins.force/20
    const end = cpu.cycles + ms * 16000
    while (cpu.cycles < end) {
      avrInstruction(cpu)
      cpu.tick()
    }
  }
}
