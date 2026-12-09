// Rules text that is not in the Official Core Rulebook PDF that rules.js is built from.
// Written by hand (tools/build-rules.py does not touch this file or img/rules-extra/), and merged
// into the Rules tab by rulesview.js:
//  - an entry whose id matches a rulebook section adds its text below that section's text, marked with its source;
//  - an entry with "after" adds a new section after that rulebook section, at level l.
// Copy the text exactly as printed. "x" is the plain text used by search.
var RBX={
 src:{
  terrain:{t:"Scenario terrain rules page",d:"2026-12-09"}
 },
 list:[
  {id:"minovsky-particles",src:"terrain",
   h:'<p>Some Gundam Assemble scenarios feature areas of densely clustered Minovsky Particles that interfere with long-range targeting, forcing units into melee combat.</p><ul><li>Units inside Minovsky Particles receive a -2 Accuracy penalty when attacking a non-adjacent target.</li><li>Units outside Minovsky Particles receive a -2 Accuracy penalty when attacking a non-adjacent target if that target is inside Minovsky Particles.</li></ul><figure><img src="img/rules-extra/minovsky.jpg" alt="A blue unit outside Minovsky Particles and a red unit inside them" loading="lazy" width="798" height="245"></figure>',
   x:"Some Gundam Assemble scenarios feature areas of densely clustered Minovsky Particles that interfere with long-range targeting, forcing units into melee combat. Units inside Minovsky Particles receive a -2 Accuracy penalty when attacking a non-adjacent target. Units outside Minovsky Particles receive a -2 Accuracy penalty when attacking a non-adjacent target if that target is inside Minovsky Particles."},
  {id:"impassable-terrain",src:"terrain",
   h:'<p><img class="rxi" src="img/rules-extra/impassable.png" alt="Impassable Terrain marker" width="81" height="83">Some scenarios feature unique structures or hazardous terrain that create impassable barriers. Units cannot move through Impassable Terrain unless they have Hover, and no unit may end their movement in a hex with Impassable Terrain.</p>',
   x:"Some scenarios feature unique structures or hazardous terrain that create impassable barriers. Units cannot move through Impassable Terrain unless they have Hover, and no unit may end their movement in a hex with Impassable Terrain."},
  {id:"interaction-points",after:"minovsky-particles",l:3,t:"Interaction Points",src:"terrain",
   h:'<p><img class="rxi" src="img/rules-extra/interaction.png" alt="Interaction Point marker" width="81" height="83">Many scenarios feature unique Interaction Points where units can pick up weapons, activate command terminals, upload data, or perform other tasks that often result in victory points or other unique benefits. These Interaction Points are added to scenario maps during setup and their use is described in each scenario guide.</p>',
   x:"Many scenarios feature unique Interaction Points where units can pick up weapons, activate command terminals, upload data, or perform other tasks that often result in victory points or other unique benefits. These Interaction Points are added to scenario maps during setup and their use is described in each scenario guide."}
 ]
};
