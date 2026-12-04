import {
  readdirSync,
  readFileSync,
} from 'node:fs'

describe('kit/hora-package.json', () => {
  describe('declaration', () => {
    describe('when read', () => {
      const declaration = JSON.parse(
        readFileSync(new URL('../../../kit/hora-package.json', import.meta.url), 'utf8')
      )

      test('should be a principles declaration of Hora Kit 1', () => {
        expect(declaration)
          .toMatchObject({
            schemaVersion: 1,
            kind: 'principles',
            horaKit: '>=1.0.0 <2.0.0',
          })
      })
    })
  })

  describe('key set', () => {
    describe('when read', () => {
      const declaration = JSON.parse(
        readFileSync(new URL('../../../kit/hora-package.json', import.meta.url), 'utf8')
      )
      const knownKeys = [
        'schemaVersion',
        'kind',
        'horaKit',
        'skillLanguages',
      ]

      test('should hold only keys the schema knows for a principles pack', () => {
        expect(knownKeys)
          .toEqual(
            expect.arrayContaining(Object.keys(declaration))
          )
      })
    })
  })

  describe('skillLanguages', () => {
    describe('when each key is read', () => {
      const declaration = JSON.parse(
        readFileSync(new URL('../../../kit/hora-package.json', import.meta.url), 'utf8')
      )
      const skillNamePattern = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/u

      test('should match the skill name pattern of the schema', () => {
        expect.each(Object.keys(declaration.skillLanguages))
          .toMatch(skillNamePattern)
      })
    })

    describe('when each value is read', () => {
      const declaration = JSON.parse(
        readFileSync(new URL('../../../kit/hora-package.json', import.meta.url), 'utf8')
      )
      const languagePattern = /^(any|[a-z][a-z0-9]*(-[a-z0-9]+)*)$/u

      test('should be "any" or a language ID', () => {
        expect.each(Object.values(declaration.skillLanguages))
          .toMatch(languagePattern)
      })
    })
  })
})

describe('skill coverage', () => {
  describe('declared skills', () => {
    describe('when compared with the folders under kit/skills/', () => {
      const declaration = JSON.parse(
        readFileSync(new URL('../../../kit/hora-package.json', import.meta.url), 'utf8')
      )
      const folderNames = readdirSync(new URL('../../../kit/skills/', import.meta.url))

      test('should name every skill folder', () => {
        expect(Object.keys(declaration.skillLanguages))
          .toEqual(
            expect.arrayContaining(folderNames)
          )
      })
    })
  })

  describe('skill folders', () => {
    describe('when compared with the skills kit/hora-package.json names', () => {
      const declaration = JSON.parse(
        readFileSync(new URL('../../../kit/hora-package.json', import.meta.url), 'utf8')
      )
      const folderNames = readdirSync(new URL('../../../kit/skills/', import.meta.url))

      test('should include every named skill', () => {
        expect(folderNames)
          .toEqual(
            expect.arrayContaining(Object.keys(declaration.skillLanguages))
          )
      })
    })
  })
})
