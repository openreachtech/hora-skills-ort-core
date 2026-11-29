import IGNORED_ADVISORIES from '../../../../scripts/stopgap-audit/IGNORED_ADVISORIES.js'

describe('IGNORED_ADVISORIES', () => {
  describe('default export', () => {
    describe('should carry each listed entry', () => {
      test('when imported', () => {
        const expected = []

        const received = IGNORED_ADVISORIES

        expect.each(received)
          .toEqual.each(expected)
      })
    })
  })
})
