// 30° hue steps, starting at rose. Each color has at least 4.8:1 contrast against white.
const palette = [
  '#c4455a', '#af592f', '#81711f', '#627a31', '#437e37', '#317f4b',
  '#207e6e', '#2379a4', '#586ac3', '#7f60be', '#a350b4', '#bd4294',
]

export function postColors(count) {
  let index = Math.floor(Math.random() * palette.length)
  let previous
  return Array.from({ length: count }, () => {
    const color = palette[index]
    // Choose a complementary or split-complementary neighbor, avoiding A-B-A.
    const choices = [5, 6, 7].map(step => (index + step) % palette.length)
      .filter(next => next !== previous)
    previous = index
    index = choices[Math.floor(Math.random() * choices.length)]
    return color
  })
}
