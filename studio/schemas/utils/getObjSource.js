/* eslint-disable no-undef */
import {studioProjectId, studioDataset} from '../../environment.js'

export const source = async (document, opts) => {
  const obj = opts.parentPath.reduce((doc, path) => {
    if (typeof path === 'object') {
      const [[property, value]] = Object.entries(path)
      return doc.find((d) => d[property] === value)
    } else {
      return doc[path]
    }
  }, document)
  if (obj.target) {
    const slug = await getTarget(obj.target._ref)
    return slug
  } else {
    return obj
  }
  // return obj.title;
}

const getTarget = async (target) => {
  const response = await fetch(
    `https://${studioProjectId}.api.sanity.io/v2021-06-07/data/query/${studioDataset}?query=*[_id == '${target}']`,
  )
  const data = await response.json()
  return data.result[0].slug.current
}
