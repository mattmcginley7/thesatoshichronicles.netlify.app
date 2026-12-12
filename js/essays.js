const archive = document.querySelector('#archive');
const entries = document.querySelector('#entries');
const rows = Array.from(entries.children);
const sort = archive.querySelector('select');
const savedFilter = document.querySelector('#saved');
const empty = archive.querySelector('.empty');
const key = 'chronicles.saved';
let saved = new Set();
try { saved = new Set(JSON.parse(localStorage.getItem(key) || '[]')); } catch {}
let topic = 'All';
let onlySaved = false;
const slugOf = row => row.querySelector('a').hash.slice(1);

function renderArchive() {
    for (const button of document.querySelectorAll('[data-save]')) {
        const active = saved.has(button.dataset.save);
        button.setAttribute('aria-pressed', active);
        const label = button.querySelector('span');
        if (label) label.textContent = active ? 'Saved' : 'Save';
    }
    savedFilter.querySelector('span').textContent = rows.filter(row => saved.has(slugOf(row))).length;
    savedFilter.setAttribute('aria-pressed', onlySaved);
    for (const button of archive.querySelectorAll('[data-topic]')) {
        button.setAttribute('aria-pressed', button.dataset.topic === topic);
    }
    const ordered = rows.slice();
    if (sort.value === 'old') ordered.reverse();
    if (sort.value === 'short') ordered.sort((a,b) => a.dataset.min - b.dataset.min);
    // The newest essay is already featured above the default list.
    const featured = !onlySaved && topic === 'All' && sort.value === 'new';
    let count = 0;
    for (const row of ordered) {
        row.hidden = (featured && row === rows[0]) || (onlySaved && !saved.has(slugOf(row))) ||
            (topic !== 'All' && !row.dataset.tags.split(' ').includes(topic));
        if (!row.hidden) count++;
    }
    if (entries.dataset.order !== sort.value) {
        entries.replaceChildren(...ordered);
        entries.dataset.order = sort.value;
    }
    document.querySelector('.shelf h2').textContent = onlySaved ? 'Saved essays' : featured ? 'More essays' : topic === 'All' ? 'All essays' : topic;
    empty.hidden = count > 0;
    empty.querySelector('p').textContent = topic === 'All' ? 'Tap the bookmark on an essay to save it on this device.' : 'No saved essays in this topic yet.';
}
archive.querySelector('.topics').onclick = event => {
    if (!event.target.dataset.topic) return;
    topic = event.target.dataset.topic;
    renderArchive();
};
savedFilter.onclick = () => {
    onlySaved = !onlySaved;
    topic = 'All';
    renderArchive();
};
empty.querySelector('button').onclick = () => {
    onlySaved = false;
    topic = 'All';
    renderArchive();
};
sort.onchange = renderArchive;
document.querySelectorAll('[data-save]').forEach(button => {
    button.onclick = () => {
        const id = button.dataset.save;
        if (saved.has(id)) saved.delete(id);
        else saved.add(id);
        try { localStorage.setItem(key, JSON.stringify([...saved])); }
        catch { savedFilter.title = 'Saved for this visit only'; }
        renderArchive();
    };
});
renderArchive();

let returnPosition = null;
archive.addEventListener('click', event => {
    if (event.target.closest('a')) returnPosition = window.scrollY;
});
function showPage() {
    const article = document.querySelector('.story:target');
    const title = article ? article.querySelector('h1').textContent : 'Essays';
    document.title = title + ' | The Satoshi Chronicles';
    document.querySelector('footer a:last-child').hash = article ? article.id : 'archive';
    document.querySelector('.skip-link').hash = article ? article.id : 'main-content';
    if (article) {
        window.scrollTo(0,0);
        article.focus({preventScroll:true});
    } else if (returnPosition !== null) {
        window.scrollTo(0,returnPosition);
        returnPosition = null;
    }
}
window.addEventListener('hashchange', showPage);
showPage();
