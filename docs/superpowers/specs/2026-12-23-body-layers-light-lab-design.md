# A body with a shape, coats that keep theirs, real light, and a mannequin with opinions

## Intent

The owner asked for the project to be taken to the next level, and named what bothers them: the figures' anatomy (friends
pointed at a seat with "a 90 degree angle", and at missing curves), Randomize taking several seconds, layers of cloth going
through each other, jacket sleeves going out of shape over a long-sleeved top, and no way to make a mannequin of one's own
body. The page should be funny in one place only: Randomize on Cloth → Lab, enough to make a visitor press it again.

The owner was away while this was made, so nobody has approved the choices below. Each is listed so that it can be overruled.

## Decisions

1. **No Rust.** Measured first: most of a slow Randomize was waiting, not arithmetic. One garment of an outfit was drafted by the
   background workers and the rest on the page itself, prints drew every motif at every point, and shaders were thrown away
   and compiled again. All of that is fixed in JavaScript. Rust would have meant a build step for a page that has none.
2. **The fold under the seat is an arc** (`foldUp`, `tuck`): high at the cleft, low under the middle of each cheek. It was
   level all the way across, and met the cleft at a right angle.
3. **Flesh is three sliders**: Muscle, Belly and Softness. They change nothing the tape measures at chest, waist and hips. One
   "body type" list would have been simpler, but people are mixtures.
4. **One's own body is given in numbers from a tape measure**, 16 of them, all optional beyond the first eight. No photo upload:
   the page has no server, and a photo of oneself is a lot to ask for. The numbers stay in the browser.
5. **The figure stands like a person**: the chest a little back, the legs slightly bowed, calves behind the shins. All garments are
   drafted on this, so every pattern has changed a little.
6. **An outer garment is moved as one cloth.** Each point used to be pushed out by itself, sideways on the body and round the arm
   on a sleeve, which tore armholes and made sleeves into strings of sausages. Now the push is spread like a skin over what is
   under it (`layerOut`). It is still geometry and not a cloth simulation.
7. **Real shadows**, from one lamp, at 2048 × 2048. They are worked out only when the page draws, which is only while something
   changes. The lamps are placed lower and further to the side, so the shape shows.
8. **The mannequin speaks on the Lab, and only there**: an occasion for the outfit, a remark, a head movement, a count of occasions
   to complete, and a button whose words change. It never insults the visitor or anybody's body. The pose the figure had comes back
   on leaving the Lab.
9. **Garments were adapted where the new body broke them.** The belly of the two 3XL figures is moderate and starts gradually; pockets on
   a hoodie or anorak are stretched straight over a bent thigh (`spanStep`); a waistband's button lap keeps its length instead of
   growing with the belly; a tutu's tiers are cut to one width; the mesh suit's underarm binding never vanishes; and the soft roll
   on the back fades out on a torso too short for it.
10. **Two existing tests were changed**, because they compared with a simpler body than the real one. The bent-knee test for trousers now
   measures against the leg's own surface, and the crotch test allows for the lean of a belly between two rows of points.

## Found on the way

The four overalls had lost their shoulder straps: the change to the White strap playsuit (2e5523e) also removed the overalls' own
setting for the width of the straps. It is back.

## Not done

- Cloth simulation: folds that form by themselves.
- The face, which is still plain.
- On Man 3XL, the lining at the back of a shirt's armhole can still be seen from the side, as before.
- A pale patch at the shoulder of the dress form under some jackets (biker jacket, trench coat). It is on the page from before too, and
  its cause was not found.
- The test "print: it runs straight down the centre seams" fails for `floralknickers` on Man M, before this work as well as after it; the other 77 tests pass.
  Beside the crotch the cloth turns down and in between the legs, and the test counts only how far the print goes sideways. The print
  itself follows the cloth there (1.16 cm for 1.26 cm). The test was left as it is.
