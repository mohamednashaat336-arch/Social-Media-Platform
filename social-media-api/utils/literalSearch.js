function literalSearch(value) {
    if (typeof value !== 'string') return '';
    return Array.from(value.trim()).slice(0, 60).join('').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = literalSearch;
