// Colours of single houses that keep their hand made fronts, corrected after photos.
// Fields: README.md. Photos are openly licensed ones from Wikimedia Commons, only looked at.
const row = 'look of the street'

export default {
  217834430: { wall: 0xdccb9f, source: 'Commons, Abovyan street, Yerevan 60, 2019: smooth pale yellow stone' }, // Abovyan 11
  31916121: { wall: 0xc3b592, source: 'Commons, Abovyan street, Yerevan 56, 2019: the pale stone of number 20 beside it' }, // beside Abovyan 20
  31663181: { roofColor: 0x6a6f63, source: 'the survey from the air saw a green roof: painted sheet, as dull as it is after years in the sun' }, // Hanrapetutyan 37

  // Four and more neighbours had one and the same rose stone. No photo shows these
  // houses: the shade is a guess, taken from other houses of the same street.
  217850622: { wall: 0xb8a08f, source: row }, // Isahakyan 34
  424035777: { wall: 0xbd9c85, source: row }, // Isahakyan 38
  173303001: { wall: 0xb79a89, source: row }, // Pushkin 43
  32861137: { wall: 0xb0917f, source: row }, // Aghayan 9
  168367656: { wall: 0xb39f8c, source: row }, // Mashtots 33, the yard house
  217850618: { wall: 0xc0a58c, source: row }, // Spendiarian 3
}
