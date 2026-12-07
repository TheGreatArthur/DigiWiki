# Changelog

## [Unreleased]

## [0.3.0] - 2026-12-07
### Changed
- Interface rebuilt to match Time Stranger's Database screen: three-zone layout, version selector with L2/R2 shoulders, Digivolution History, computed tree connectors, two-column stats, roster drawer, Digivolution stinger, key prompts.
- Data split per version and fetched on demand (JS bundle 673 KB → 165 KB).
- M PLUS 1 font bundled locally.
### Fixed
- B1 off-chart links resolved to the wrong version; B2 double navigation on Enter; B3 duplicate links;
  B4 Digivolution History rooted at the wrong Digimon; B5 "Digimon" placeholder stage; B6 "(See FAQ)" leftovers;
  B7 dataset in the main bundle; B8 images served without cache; B9 no preview on touch; B10 hover flicker;
  B11 mixed time formats; B12 shortcuts captured inside controls; B13 invalid URLs not normalised;
  B14 Esc trail lost on reload; B15 bars relative to the global maximum; B16 missing Humulos assets documented;
  B17 Google Fonts request; B18 credit line.

## [0.2.0] - 2026-12-07
### Changed
- New interface modelled on Digimon Story: Time Stranger's Digivolution screen; English only.
- Data and assets now imported from Humulos: 22 Color charts, 601 Digimon, real sprites and artworks.
### Removed
- Retro 2000s theme, placeholder sprites, home page texts.
- V-Pet prototype (page now shows "In progress").

## [0.1.0] - 2026-12-07
### Added
- First prototype: evolution trees for DMC Ver.1–5 and a local V-Pet.
