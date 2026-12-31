# Sky response fixture

`manchester-sky.json` contains selected fields from a real [SpaceCatalog visible sky response](https://spacecatalog.org/api/v1/visible?lat=53.4808&lon=-2.2426&min_alt=0&limit=100&time=2026-12-30T10%3A55%3A00Z), with observation time 30 December 2026 at 10:55 UTC. Tests do not make external API calls.

Star data: HYG Database v4.1, Astronexus ([source](https://codeberg.org/astronexus/hyg)). HYG fields and adapted fixture star data remain under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

The response also includes records for the Sun, Moon and planets. Tests retain these records to check that they are excluded from the starfield. These fields are from SpaceCatalog curated data ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) and JPL Planetary Satellite Data. JPL attribution: Solar System Dynamics, Planetary Satellite Mean Elements; Planetary Satellite Physical Parameters; Planetary Satellite Discovery Circumstances ([source](https://ssd.jpl.nasa.gov/sats/), downloaded by SpaceCatalog in December 2026).

## Galaxy fixtures

`galaxies.json` contains the OpenNGC records and selected fields from a real [SpaceCatalog galaxy catalogue response](https://spacecatalog.org/api/v1/objects?category=galaxy&mag_max=9&limit=50&epoch=2026-12-30T10%3A55%3A00Z&frame=date). Positions use the true equator and equinox of 30 December 2026 at 10:55 UTC. The fixture includes the Magellanic Clouds to check that galaxies below Manchester’s horizon are excluded. Tests that advance time change the response epoch to simulate a subsequent catalogue response.

`galaxy-positions.json` contains Andromeda’s altitude and azimuth from an independent [visible sky response](https://spacecatalog.org/api/v1/visible?lat=53.4808&lon=-2.2426&min_alt=20&limit=100&time=2026-12-30T10%3A55%3A00Z) at the same time. The 20-degree altitude floor lets this galaxy appear in that response’s brightest 100 objects. The rendering flow test compares the projected catalogue coordinates with this reference, without an external call.

Galaxy data and both adapted fixtures: [OpenNGC, Mattia Verga](https://github.com/mattiaverga/OpenNGC), through SpaceCatalog, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
