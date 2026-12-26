// What a phone needs before it can start building the city: everybody is shaped
// after Aram, and signs are painted from these pictures. The page asks for them
// together with the game itself, see web/load.js.
export const firstNames = ['aram', 'dining', 'ararat']
export const firstFiles = firstNames.map((name) =>
  name === 'dining' ? 'textures/' + name + '.png' : name === 'ararat' ? 'textures/ararat.jpg' : 'models/' + name + '.glb',
)
