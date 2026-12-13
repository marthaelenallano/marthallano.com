(() => {
  const github = CMS.getBackend('github');
  const init = github.init;
  github.init = (...args) => {
    const backend = init(...args);
    const save = backend.persistEntry.bind(backend);
    backend.persistEntry = async (entry, options) => {
      const files = entry.dataFiles;
      if (!options?.useWorkflow || options.collectionName !== 'emociones' || files?.length !== 1)
        return save(entry, options);
      const file = files[0];
      const front = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(file.raw);
      if (!front || !/^listo: true\r?$/m.test(front[1])) return save(entry, options);
      if (!file.slug || file.path !== '_posts/' + file.slug + '.md' || file.newPath)
        throw Error('Revisá la ruta del escrito antes de marcar Listo.');
      const raw = front[0].replace(/^listo: true\r?\n/m,'') + file.raw.slice(front[0].length);
      const result = await save({...entry, dataFiles:[{...file,raw}]}, options);
      const note = document.createElement('p');
      note.setAttribute('role','status');
      note.style.cssText='position:fixed;bottom:16px;left:5%;width:90%;padding:16px;background:#2f5d3a;color:white;text-align:center;z-index:2147483647';
      document.body.append(note);
      note.textContent='Guardado. Publicando…';
      try {
        await backend.publishUnpublishedEntry('emociones',file.slug);
        note.textContent='Enviado al sitio. Puede tardar un minuto en aparecer.';
      } catch {
        note.textContent='Guardado. No pude confirmar la publicación. Revisá el estado del borrador en el editor.';
        note.style.background='#913e28';
      }
      setTimeout(()=>location.replace(location.pathname+'?inicio='+Date.now()+'#/collections/emociones'),3500);
      return result;
    };
    return backend;
  };
  CMS.init();
})();
