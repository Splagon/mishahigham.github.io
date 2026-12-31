# Constellation data

`src/data/constellations.ts` contains 674 star connections for 88 western constellations. The data defines the figures, not the official constellation boundaries. The page draws a connection only when both stars are present in the current Manchester sky response.

## Sources and licence

- Figure connections: [Stellarium western sky culture](https://github.com/Stellarium/stellarium-skycultures/blob/92df9e4c48c7a3b21d4b0cfc6ce088dd8ce2f2df/western/index.json), revision `92df9e4c48c7a3b21d4b0cfc6ce088dd8ce2f2df`. Copyright Stellarium team. Its [source notice](https://github.com/Stellarium/stellarium-skycultures/blob/92df9e4c48c7a3b21d4b0cfc6ce088dd8ce2f2df/western/description.md#license) specifies CC BY-SA for text and data. No illustrations are used.
- Star names and catalogue cross-references: [HYG Database v4.1, Astronexus](https://github.com/astronexus/HYG-Database/blob/3bf37f4b2d5460e1278286320d1d62fab9b493c1/hyg/CURRENT/hygdata_v41.csv), revision `3bf37f4b2d5460e1278286320d1d62fab9b493c1`. The [HYG source licence](https://github.com/astronexus/HYG-Database/blob/3bf37f4b2d5460e1278286320d1d62fab9b493c1/hyg/CURRENT/LICENSE) is CC BY-SA 4.0.

Misha Higham’s adapted connection data is provided under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Source data was retrieved on 30 December 2026. The page also includes source attribution in its sky credit.

## Data preparation

For each Stellarium constellation, each pair of consecutive Hipparcos identifiers in a line becomes a connection. The optional `thin` style marker is removed; it does not change the connections. Each identifier is matched to HYG’s `hip` column. The endpoint uses HYG’s `proper` name, or `HD ` followed by its `hd` identifier when no proper name exists. All endpoints have a match.

Constellation names use Stellarium’s native Latin names. `Bootes` is written as `Boötes` to match the sky API. The compact file contains only names and endpoint pairs. It contains no star coordinates, illustrations or boundary data.

## Drawing the figures

`getConstellationLines` matches endpoint names to the API response. Each segment uses the same projected coordinates as its two stars. Missing endpoints produce no segment. Separate remaining segments are not joined across a missing star. This keeps figures aligned as the sky changes, but figures can be incomplete because the API returns only the brightest 100 objects above the horizon.

The SVG draws faint dotted lines behind the stars. Dots keep their screen size when the sky map is scaled. Lines do not receive pointer input. Hover or keyboard focus on a star makes that constellation’s visible segments slightly brighter. Tests check the Plough and Cassiopeia, endpoint alignment, sky refresh, missing endpoints, hover and unavailable data.
