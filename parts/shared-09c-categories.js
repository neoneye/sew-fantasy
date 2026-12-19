  // -------- categories: what kind of garment each one is, and what it is made of. Both are only names, so the page can list them
  // without drafting or drawing anything.
  // A garment belongs to one product group or to several (a suit of two pieces, say).
  SF.PRODUCTS = [
    ['Swimsuits', 'turquoiseshoulder neonswimsuit bathingdress stripebathing wetsuit redtankswimsuit racersuit rashsuit metalsuit pinkgloss holosuit oilracer pythongold zipgold zipsilver snakesuit neonholo catswim cherrysuit colorbands hourglass sequinchains plaidromper lasersuit whitecutoutsuit meshinset crosslace bluewrap tricolor blackshoulder crosshalter vestswim'],
    ['Monokinis', 'zebramonokini chainsuit goldlace olivering blackcutouts leopardblock ringduo nightsnake goldkeyhole redmonokini'],
    ['Bikinis', 'crochetbikini neonbikini ginghambikini polkadotbikini stripebikini bluebikini whitebottom neckset heartset'],
    ['Bodysuits', 'clearmac aerobicsset leotardshorts redvinylbodysuit plungehalterbody zipkeyhole meshzip openback sequinbody redfoilbody bronzebody sheervbody lacehalter meshlace'],
    ['Rompers and unitards', 'strapplaysuit stripebathing terryromper flowerromper pinkromper sportromper redunitard yokeunitard'],
    ['Catsuits and jumpsuits', 'pvcjumpsuit strapplaysuit pinkjumpsuit flightsuit pitcrewsuit hiviscoverall hivisbib chromesuit gridsuit onelegsuit crewsuit canvasoveralls latexsuit wetsuit redvinylcatsuit beigevinylcatsuit goldsuit ladderjersey ladderwet wetlookplaysuit emeraldsequinsuit discosuit cameljumpsuit cordjumpsuit crewnavy prisonorange overalls hazmat miparti onesleeve'],
    ['Lingerie and corsets', 'floralknickers crinolinecage pantalettes chemise1850 petticoat drawers1900 frenchknickers bloomers teagown spikecorset redhalter lacedhalter combinations silkgown camisole tulleteddy wingcorset lacehalter lacebralette heartset meshbrief redfoilbody sequinbody fishnets lacestockings meshlace'],
    ['Tops', 'mintstripetee sunsettee peachbatwing neonoffshoulder pastelpinktee scrubs hivishoodie cravatshirt waistcoat shirtwaist1900 ringertee vestovershirt hankytop offshouldersweat slouchsweat batwingjumper skijumper bretontop argylesweater angoracardigan fleecehoodie organzablouse spikecorset redhalter lacewaisttop lacedhalter ringtank camisole chemisette mohairsweater vnecksweater bluecardigan raglantee pointelletop hoodie pinkracercroptop tubetop vesttop holotop seamtee meshtee meshtop greytee cardigan wraptee crosstop cablehalter gatherhalter bandhalter ladderhalter brownhalter lacebralette wingcorset tiedyehenley'],
    ['Shirts', 'pinksilkshirt campshirt pinkaloha refereeshirt camouniform cravatshirt shirtwaist1900 vestovershirt chambrayshirt oxfordshirt flannelshirt organzablouse alohashirt stripedshirt pianotie satinshirt snapshirt goldleopard patrol cabincrewshirt cabincrewvest'],
    ['Dresses', 'turquoisebandage nursedress bloomercostume chemise1850 teagown bathingdress babydoll pinafore slipovertee bandagedress collardress wrapdress kimono sari chiton promdress bridesmaiddress plaidshirtdress cordshirtdress damaskqipao pindress pleatsdress delphosgown crystalgown chiffondress featherdress discdress silkgown velvetdress velvetgown gothdress cabledress lacezip barebackknit floralsundress bluevinyldress dragonqipao goldslip pinkslip glossdress sidedress colourblockmaxi bardotdress tierdress sheerhalter halterdress crossdress plungedress drapehalter keyholemini oringcutoutdress cutdress skaterred pinkvinyl sequindress floralsequingown sagesequingown beaddress keyholeshoulder chaindress harlequindress knitdress thedress stripedress uniformbelt uniformcoat cabincrewdress cabinwrapdress stewardess70'],
    ['Skirts', 'tartandome flouncedome walkingskirt petticoat plaidsuit noirsuit flyplaid raraskirt asymskirt hankyskirt slitskirt sarong taffetaskirt bouclesuit kilt cordskirt pleatedtennisskirt dotskirt leatherskirt pinkskirt silverskirt holoskirt chainskirt tutu cabincrewsuit cabincrewshirt stewardess60'],
    ['Shorts', 'pinkshorts whiteshorts pantalettes drawers1900 frenchknickers bloomers boxers chinoshorts cuffeddenimshorts denimhearts jerseyhotshorts leopardbikeshorts blueshorts tiedyeshorts silverfoilshorts goldfoilshorts holoshorts leathershorts creamshorts laceupshorts suedeshorts zipshorts knitshorts meshbrief studshorts lacesideshorts floralknickers'],
    ['Trousers', 'bluesuittee whitesuittee minttrousers scrubs camouniform cheftrousers turnoutpants hivistrousers straptrousers bloomercostume norfolksuit sacksuit baggyjeans carpenterjeans popperpants execsuit onestrapoveralls camocargo canvasoveralls seersuckersuit tonicsuit hikepants pontepants cordpants quiltpants straightlegjeans acidwashjeans zipjeans linensuit shellsuit shellpants hammerpants stirruppants cargopants paisleyflares widesweats harempants leatherpants riderpants crocsuit crewgrey patrol convictstripe tickstripesuit costumepants leathercostume cabincrewvest'],
    ['Leggings', 'velvetleggings heatherleggings scrunchleggings shinyleggings silverleggings hololeggings meshleggings zebraleggings snakeleggings'],
    ['Tights and stockings', 'lurextights fishnets lacestockings'],
    ['Jackets', 'gothjacket bluesuittee whitesuittee lilacblazer peachblazer pilotjacket securitybomber hivisvest paramedicjacket checkbandjacket turnoutcoat waistcoat norfolksuit sacksuit plaidsuit execsuit noirsuit sidetunic chefjacket acidwashjacket powerblazer varsityjacket shellsuit linensuit navyworkvest plumwindbreaker redanorak tweedjacket greytrackjacket fleecehoodie ripstopanorak smokingjacket bouclesuit flyingjacket waxjacket hivisjacket seersuckersuit tonicsuit beltedjacket wooljacket bandjacket furjacket hoodie blackleatherjacket bikerjacket riderjacket zipjacket snakejacket crocjacket crocsuit greypufferjacket bomber vesttop crewgrey convictstripe tickstripesuit costumejacket leathercostume goldlame cabincrewsuit cabincrewvest stewardess60'],
    ['Coats', 'labcoat hivisparka turnoutcoat frockcoat dustercoat stormcoat clearmac citycoat silverpuffer houndstoothcoat ripstopanorak mylarcoat trenchcoat furcollarcoat minkcoat redpuffercoat coatvinyl coatbutton coatdouble raincoat uniformcoat'],
    ['Uniforms and workwear', 'riotsuit sidetunic crewsuit navyworkvest canvasoveralls chambrayshirt hivisjacket hivisvest hivisparka paramedicjacket checkbandjacket turnoutcoat turnoutpants hivistrousers hiviscoverall hivisbib hivishoodie scrubs labcoat pilotjacket flightsuit pitcrewsuit camouniform nursedress securitybomber refereeshirt cheftrousers patrol uniformbelt uniformcoat crewnavy crewgrey prisonorange convictstripe tickstripesuit stripedress hazmat cabincrewsuit cabincrewshirt cabincrewvest cabincrewdress cabinwrapdress stewardess60 stewardess70'],
    ['Cabin crew', 'cabincrewsuit cabincrewdress cabinwrapdress cabincrewshirt cabincrewvest stewardess60 stewardess70 pilotjacket'],
    ['Two-piece sets', 'bluesuittee whitesuittee norfolksuit sacksuit plaidsuit execsuit noirsuit sidetunic riotsuit bouclesuit seersuckersuit tonicsuit neckset heartset crocsuit crewgrey patrol convictstripe tickstripesuit leathercostume cabincrewsuit cabincrewshirt cabincrewvest stewardess60'],
    ['The 1850s', 'crinolinecage tartandome flouncedome pantalettes chemise1850 bloomercostume frockcoat waistcoat cravatshirt straptrousers'],
    ['The 1900s', 'shirtwaist1900 walkingskirt petticoat drawers1900 teagown bathingdress stripebathing norfolksuit sacksuit dustercoat'],
    ['The 1980s', 'bluesuittee pinksilkshirt mintstripetee sunsettee neonbikini turquoiseshoulder peachbatwing turquoisebandage neonoffshoulder pinkshorts whitesuittee lilacblazer pastelpinktee minttrousers campshirt pinkaloha neonswimsuit peachblazer pinkjumpsuit whiteshorts linensuit powerblazer acidwashjeans acidwashjacket plumwindbreaker redanorak navyworkvest stirruppants varsityjacket slouchsweat aerobicsset promdress shellsuit raraskirt leotardshorts zipjeans pianotie'],
    ['The 1990s', 'hankytop ringertee vestovershirt baggyjeans carpenterjeans popperpants babydoll pinafore slipovertee bandagedress plaidsuit'],
    ['Retro-future', 'stormcoat clearmac execsuit noirsuit sidetunic riotsuit collardress chromesuit gridsuit crewsuit silverpuffer citycoat mylarcoat hazmat'],
  ].map(([name, ids]) => ({ name, ids: ids.split(' ') }));
  // The slot a garment is worn in, when the figure wears a look of several (shared-09e-look.js): 'whole' (a dress, a
  // jumpsuit, a swimsuit, a suit or set: it takes the top's place and the bottom's), 'top', 'bottom', or 'over' (a jacket or
  // coat, over either). Found from the product groups; a garment's own slot: in the catalogue wins. A garment in a bottom
  // group and in a top or jacket group is a set; lingerie in a bottom group (knickers, stockings) is a bottom.
  // SF.SLOTS: the slots as they are worn, from the inside out (a whole garment is where the bottom is).
  SF.SLOTS = ['bottom', 'top', 'over'];
  let slots = null;
  SF.slotOf = id => {
    if (!slots) {
      const by = Object.fromEntries(SF.PRODUCTS.map(g => [g.name, new Set(g.ids)])), any = (gid, names) => names.some(n => by[n] && by[n].has(gid));
      const WHOLE = ['Swimsuits', 'Monokinis', 'Bikinis', 'Bodysuits', 'Rompers and unitards', 'Catsuits and jumpsuits', 'Dresses', 'Two-piece sets'], OVER = ['Jackets', 'Coats'], TOP = ['Tops', 'Shirts'], LINGERIE = ['Lingerie and corsets'], BOTTOM = ['Skirts', 'Shorts', 'Trousers', 'Leggings', 'Tights and stockings'];
      slots = {};
      for (const gid of Object.keys(SF.GARMENTS)) { const own = SF.GARMENTS[gid].slot, bottom = any(gid, BOTTOM);
        slots[gid] = own || (any(gid, WHOLE) || (bottom && any(gid, [...OVER, ...TOP])) ? 'whole' : any(gid, OVER) ? 'over' : bottom ? 'bottom' : any(gid, [...TOP, ...LINGERIE]) ? 'top' : 'whole'); }
    }
    return slots[id];
  };
  // A texture group is some cloths, some prints, or both. A garment is in it if any of its pieces is cut from one of them.
  const TEX = (name, cloths, prints) => ({ name, cloths: cloths ? cloths.split(' ') : [], prints: prints ? prints.split(' ') : [] });
  SF.TEXTURES = [
    TEX('Denim', 'denim stretchdenim'),
    TEX('Cotton, wool, twill and linen', 'chino poplin oxford linen flannel gabardine melton doublewool batiste voile seersucker rayon waxcotton hivis chambray canvas', 'chambray'),
    TEX('Tweed, tartan and suiting', 'boucle tonic seersucker herringbone', 'tartan tweedmix seerstripe houndstooth buffalo argyle'),
    TEX('Jersey and sweatshirt', 'glowcloth jersey thedress sweat ponte fineknit fleece terry lurex'),
    TEX('Velvet, corduroy and fur', 'velvet silkvelvet crushedvelvet corduroy foxfur shag astroturf minkfur mohair angora shearling feathers terry'),
    TEX('Chunky and ribbed knits', 'cableknit lambswool mohair angora fineknit pointelleknit ribknit finerib stockinette cable crochet cottoncrochet'),
    TEX('Crepe', 'crepe'),
    TEX('Satin and silk', 'satin silksatin satinlycra lame shinyribbon delphos taffeta organza', 'damask'),
    TEX('Pleated', 'micropleat delphos'),
    TEX('Leather and suede', 'leather croc snakeskin suede nappa shearling'),
    TEX('Faux leather and matt coating', 'pu mattcoat'),
    TEX('Vinyl and wet look', 'vinyl holo latex'),
    TEX('Rubber and foam', 'ribrubber hexpad latex neoprene'),
    TEX('Glossy stretch', 'gloss spandex pearl satinlycra'),
    TEX('Swim tricot', 'tricot crinkle'),
    TEX('Foil and metallic', 'silverquilt ducttape reflective tinsel foil dotfoil smoothfoil metallycra crackfoil champfoil rainbowfoil duofoil snakefoil holofoil lame holodot mylar lurex'),
    TEX('Iridescent and holographic', 'holo holofoil hololycra holosnake holopvc holomesh filmlycra rainbowfoil pearl holodot', 'holodots'),
    TEX('Sequins and rhinestones', 'sequin sequinrows rhinestone flipsequin tinsel crystalnet discs', 'beadswags goldscroll goldscroll2'),
    TEX('Metal mesh and chain', 'chainmail ringmesh discs'),
    TEX('Clear plastic', 'clearpvc holopvc bubblewrap'),
    TEX('Mesh, net and tulle', 'net tulle holomesh softtulle shimmervoile chiffon flocknet voile crystalnet organza', 'mesh diamondnet meshswirl sheerv fishnet1 fishnet2 fishnet3 fishnet4 fishnet5 sheernet flockdots'),
    TEX('Lace', '', 'lace floralnet rosenet finelace whitework guipure ladderlace picot edgelace heartlace'),
    TEX('Openwork', 'pointelleknit cottoncrochet', 'pointelle crochetflower crochetmesh crochetrows eyelet lasercut ladder tiers'),
    TEX('Quilted and coated', 'silverquilt hexpad quilt channelquilt diamondquilt coated ripstop nylontaffeta'),
    TEX('Snake and crocodile', 'croc snakeskin holosnake snakefoil', 'pinksnake python foilsnake nightscales'),
    TEX('Animal hides', '', 'leopard pinkleopard zebra zebragrey cow giraffe tiger dalmatian'),
    TEX('Flowers and fruit', '', 'floral embroidery mintfront mintback mintdense mintspray floralnet rosenet finelace whitework guipure cherries darkcherries lasercut hibiscus fadedroses redroses'),
    TEX('Stripes and checks', '', 'sunset refstripe tripletrim checkband stripes goldbraid bandstripe varsitystripe tickstripe pastel gingham greycheck windowplaid plaid70 crochetstripe hourglass slantbands yokeblock tartan seerstripe hivistape houndstooth buffalo breton argyle'),
    TEX('Dots and diamonds', '', 'dots harlequin memphis lasergrid holodots flockdots'),
    TEX('Tie-dye, paisley and heather', '', 'rainbow tiedye acidwash splatter mottle boho melange heather oilbloom camo'),
    TEX('Pictures', '', 'vestsuit yincats yincats2 dragon nordic pianokeys flames lightning eyeballs ducks bananas pizza banknotes smiley sky galaxy citylights neontubes'),
    TEX('Surfaces and graphics', '', 'brick woodgrain marble circuit hazard barcode crossword colourbars opart newsprint grannysquare patchwork readout hullplates terminal'),
    TEX('Things that are not cloth', 'bubblewrap binbag paper cardboard ducttape hessian astroturf', 'newsprint brick'),
  ];
  // The cloths and prints of every garment that has pieces of more than its own one: a list of cloth/print, as drafted at the usual
  // fit. A test holds it up against the garments themselves.
  const FABRICS = {
    knitshorts: 'crochet/crochetstripe ribknit/melange', crochetbikini: 'cottoncrochet/crochetflower cottoncrochet/crochetmesh cottoncrochet/crochetrows', laceupshorts: 'pu/solid satin/solid velvet/solid', suedeshorts: 'suede/solid satin/solid', meshbrief: 'tricot/solid tulle/solid', fishnets: 'net/fishnet2 net/solid',
    lacestockings: 'net/floralnet net/lace', meshleggings: 'tricot/solid tricot/mesh', paisleyflares: 'jersey/boho jersey/solid', satinshirt: 'silksatin/mintfront silksatin/mintback tulle/mintspray silksatin/mintdense',
    lasersuit: 'tricot/lasercut tricot/solid', catswim: 'tricot/yincats tricot/yincats2 tricot/solid', goldsuit: 'satinlycra/solid smoothfoil/solid', tutu: 'jersey/solid tricot/solid softtulle/solid',
    wingcorset: 'rainbowfoil/solid tricot/solid', halterdress: 'linen/solid linen/eyelet', racersuit: 'gloss/solid metallycra/solid tricot/solid', metalsuit: 'pearl/solid gloss/zebragrey foil/solid satinlycra/goldscroll satinlycra/goldscroll2', heartset: 'finerib/solid tricot/edgelace',
    chainsuit: 'tricot/solid chainmail/solid', goldlace: 'foil/solid tricot/solid', leopardblock: 'tricot/leopard tricot/solid', colorbands: 'gloss/slantbands gloss/solid',
    hourglass: 'tricot/hourglass tricot/solid', sequinchains: 'sequin/solid chainmail/solid', neonholo: 'holofoil/solid tricot/solid', cherrysuit: 'tricot/cherries tricot/solid',
    meshzip: 'dotfoil/solid net/fishnet4 tricot/solid', pythongold: 'tricot/python foil/solid', zipgold: 'smoothfoil/solid tricot/solid', zipsilver: 'champfoil/solid tricot/solid',
    crosslace: 'tricot/solid foil/solid', meshinset: 'tricot/solid net/fishnet3', sequinbody: 'sequin/solid net/fishnet4 tricot/solid', lacehalter: 'net/heartlace tricot/solid',
    redhalter: 'nappa/solid satin/solid', lacewaisttop: 'jersey/solid net/finelace',
    redfoilbody: 'foil/meshswirl net/fishnet4 foil/solid tricot/solid', cablehalter: 'cable/solid crinkle/solid', lacebralette: 'jersey/melange net/guipure satin/solid net/picot', ladderhalter: 'tricot/solid tricot/mesh',
    sheervbody: 'jersey/solid net/fishnet5 shinyribbon/solid', flowerromper: 'sequinrows/embroidery satinlycra/solid', yokeunitard: 'tricot/solid tricot/yokeblock', vestswim: 'tricot/vestsuit tricot/solid',
    meshtee: 'holomesh/solid jersey/solid tricot/solid', denimhearts: 'stretchdenim/solid jersey/solid', meshtop: 'tulle/solid tricot/solid', raincoat: 'clearpvc/solid pu/solid',
    crewgrey: 'chino/solid jersey/solid', uniformbelt: 'chino/solid pu/solid', crocsuit: 'nappa/solid croc/solid', meshlace: 'satin/guipure satin/solid tulle/solid vinyl/solid', costumejacket: 'nappa/solid satin/solid', leathercostume: 'nappa/solid satin/solid', goldlame: 'lame/solid rhinestone/solid', redmonokini: 'foil/solid chainmail/solid',
    bardotdress: 'crepe/darkcherries chiffon/darkcherries net/floralnet', tierdress: 'poplin/greycheck poplin/ladderlace', cardigan: 'finerib/solid ribknit/solid',
    zipjacket: 'nappa/solid ringmesh/solid',
    oringcutoutdress: 'jersey/mottle jersey/solid',
    cordjumpsuit: 'corduroy/solid flannel/plaid70', navyworkvest: 'channelquilt/solid ribknit/solid satin/solid', discosuit: 'sequin/solid rhinestone/solid', plaidshirtdress: 'flannel/plaid70 corduroy/solid', cordshirtdress: 'corduroy/solid flannel/plaid70',
    thedress: 'thedress/tiers thedress/lace',
    spikecorset: 'mattcoat/solid satin/solid', gothjacket: 'pu/solid net/finelace satin/solid', lacedhalter: 'tulle/solid jersey/solid satin/solid',
    crinolinecage: 'batiste/solid satin/solid', tartandome: 'taffeta/tartan batiste/solid satin/solid', flouncedome: 'taffeta/solid batiste/solid satin/solid', pantalettes: 'batiste/solid net/guipure', frenchknickers: 'silksatin/solid net/finelace', floralknickers: 'net/finelace satin/redroses satin/solid', lacesideshorts: 'net/finelace pu/solid', pvcjumpsuit: 'satin/solid vinyl/solid', bloomercostume: 'batiste/floral batiste/solid', waistcoat: 'silksatin/damask satin/solid', cravatshirt: 'linen/solid satin/solid',
    shirtwaist1900: 'batiste/solid satin/solid', drawers1900: 'batiste/solid net/guipure', teagown: 'batiste/solid satin/solid', bathingdress: 'finerib/solid jersey/solid', norfolksuit: 'cableknit/solid herringbone/solid',
    hankytop: 'clearpvc/solid net/edgelace satin/solid', popperpants: 'gloss/solid satinlycra/solid', pinafore: 'denim/solid jersey/solid', slipovertee: 'jersey/solid satin/solid', ringertee: 'finerib/solid jersey/solid', vestovershirt: 'lambswool/solid oxford/solid ribknit/solid', plaidsuit: 'finerib/solid flannel/tartan', camisole: 'batiste/solid net/finelace net/guipure satin/solid', chemisette: 'batiste/solid voile/sheernet voile/whitework', silkgown: 'crepe/solid satin/solid', combinations: 'batiste/solid net/guipure',
    furcollarcoat: 'foxfur/solid melton/melange', bluecardigan: 'fineknit/solid finerib/solid ribknit/solid', mohairsweater: 'mohair/solid ribknit/solid', vnecksweater: 'lambswool/solid ribknit/solid', mylarcoat: 'mylar/solid vinyl/solid', smokingjacket: 'silksatin/solid silkvelvet/solid', angoracardigan: 'angora/solid finerib/solid ribknit/solid', fleecehoodie: 'fleece/solid ribknit/solid', argylesweater: 'lambswool/argyle ribknit/solid', zebramonokini: 'chainmail/solid tricot/zebra', flyingjacket: 'shearling/solid suede/solid', waxjacket: 'corduroy/solid waxcotton/solid', hikepants: 'chino/solid gabardine/solid', boxers: 'jersey/solid ponte/solid', pointelletop: 'pointelleknit/pointelle ribknit/solid',
    velvetdress: 'flocknet/flockdots velvet/solid', velvetgown: 'flocknet/sheernet velvet/solid', gothdress: 'flocknet/sheernet net/finelace net/ladderlace satin/solid velvet/solid', cabledress: 'cableknit/solid lambswool/solid ribknit/solid', lacezip: 'mattcoat/solid net/rosenet tricot/edgelace', bandjacket: 'gabardine/goldbraid gabardine/solid satin/solid',
    hivisvest: 'hivis/solid reflective/solid', hivisparka: 'hivis/solid reflective/solid', paramedicjacket: 'gabardine/solid hivis/solid reflective/solid', checkbandjacket: 'hivis/solid reflective/checkband reflective/solid',
    turnoutcoat: 'canvas/solid reflective/tripletrim', turnoutpants: 'canvas/solid reflective/tripletrim', hivistrousers: 'hivis/solid reflective/solid', hiviscoverall: 'hivis/solid reflective/solid', hivisbib: 'hivis/solid reflective/solid',
    hivishoodie: 'reflective/solid ribknit/solid sweat/solid', whitesuittee: 'jersey/solid linen/solid', bluesuittee: 'jersey/solid linen/solid', peachbatwing: 'fineknit/solid ribknit/solid', neonoffshoulder: 'ribknit/melange sweat/solid', pilotjacket: 'gabardine/solid lame/solid',
    plumwindbreaker: 'nylontaffeta/solid ribknit/solid', hoodie: 'ribknit/solid sweat/solid', greytrackjacket: 'ribknit/solid satinlycra/solid', raraskirt: 'jersey/solid latex/solid poplin/memphis', batwingjumper: 'fineknit/lasergrid ribknit/solid', varsityjacket: 'leather/solid melton/solid ribknit/varsitystripe', slouchsweat: 'ribknit/melange sweat/melange', aerobicsset: 'ribknit/solid shinyribbon/solid spandex/solid terry/solid', promdress: 'taffeta/solid tulle/lace', kimono: 'crepe/solid satin/solid', chiton: 'lame/solid voile/solid', flyplaid: 'gabardine/tartan lame/solid poplin/solid', offshouldersweat: 'ribknit/melange sweat/melange', pianotie: 'poplin/solid satin/pianokeys satin/solid', linensuit: 'fineknit/solid linen/solid', stormcoat: 'leather/solid waxcotton/solid', clearmac: 'clearpvc/solid pu/solid vinyl/solid', execsuit: 'ribrubber/solid tonic/solid', noirsuit: 'foxfur/solid gabardine/solid', sidetunic: 'gabardine/solid satin/solid', riotsuit: 'chino/solid hexpad/solid ribknit/solid satin/solid', leotardshorts: 'nylontaffeta/solid ribknit/solid spandex/solid spandex/zebra', shellsuit: 'nylontaffeta/solid ribknit/solid', skijumper: 'ribknit/solid stockinette/nordic', barebackknit: 'cableknit/solid ribknit/solid stockinette/solid', tulleteddy: 'net/finelace satin/solid tricot/edgelace tricot/solid tulle/solid', quiltpants: 'diamondquilt/solid poplin/solid', cordskirt: 'corduroy/solid net/finelace',
    beaddress: 'jersey/beadswags satin/solid sequin/solid',
    cabincrewsuit: 'gabardine/solid jersey/solid lame/solid', cabincrewshirt: 'gabardine/solid poplin/solid', cabincrewvest: 'gabardine/solid poplin/solid satin/solid', cabincrewdress: 'crepe/solid pu/solid',
  };
  SF.fabricsOf = id => (FABRICS[id] || `${SF.GARMENTS[id].cloth}/${SF.GARMENTS[id].print}`).split(' ').map(s => s.split('/'));
  SF.texturesOf = id => { const F = SF.fabricsOf(id); return SF.TEXTURES.filter(t => F.some(([c, p]) => t.cloths.includes(c) || t.prints.includes(p))); };
  SF.categories = () => { const ids = Object.keys(SF.GARMENTS), by = new Map(SF.TEXTURES.map(t => [t, []])); for (const id of ids) for (const t of SF.texturesOf(id)) by.get(t).push(id);
    return [{ name: 'Products', groups: SF.PRODUCTS }, { name: 'Textures', groups: SF.TEXTURES.map(t => ({ name: t.name, ids: by.get(t) })).filter(g => g.ids.length) }]; };

