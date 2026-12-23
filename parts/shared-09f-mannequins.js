  // -------- a mannequin as a file
  // A mannequin is everything the page shows: the figure, its pose, what it wears and the backdrop. What it holds is put
  // together and checked by the page (parts/ui-07e-mannequins.js), since most of the lists it picks from are there; here
  // is the file it is exported to: { format, version, mannequins: [{ name, picture, data }] }, one or many alike.
  const MANNEQUIN_FORMAT = 'sew-fantasy-mannequin', MANNEQUIN_VERSION = 1;
  // A name on one line, 80 characters at most. It is shown as text, never as HTML.
  SF.mannequinName = v => typeof v === 'string' ? [...v.replace(/[\s\u0000-\u001f\u007f]+/g, ' ').trim()].slice(0, 80).join('').trim() : '';
  // The small picture: a JPEG written out in the file itself, or nothing.
  SF.mannequinPicture = v => typeof v === 'string' && v.length <= 200000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(v) ? v : '';
  SF.mannequinFile = list => JSON.stringify({ format: MANNEQUIN_FORMAT, version: MANNEQUIN_VERSION, mannequins: list.map(({ name, picture, data }) => ({ name, picture, data })) }, null, 1);
  // The mannequins in a file, with their data as it was written (still to be checked). Throws, with words for the visitor.
  SF.mannequinRead = text => {
    let o = null; try { o = JSON.parse(text); } catch (e) { /* told below */ }
    if (!o || typeof o !== 'object' || o.format !== MANNEQUIN_FORMAT || !Array.isArray(o.mannequins)) throw new Error('This is not a mannequin file from Sew Fantasy.');
    if (o.version !== MANNEQUIN_VERSION) throw new Error(o.version > MANNEQUIN_VERSION ? 'This file was made by a newer version of Sew Fantasy. Reload the page and try again.' : 'This is not a mannequin file from Sew Fantasy.');
    const list = o.mannequins.filter(m => m && typeof m === 'object' && m.data && typeof m.data === 'object').map(m => ({ name: SF.mannequinName(m.name) || 'Mannequin', picture: SF.mannequinPicture(m.picture), data: m.data }));
    if (!list.length) throw new Error('There is no mannequin in this file.');
    return list;
  };
