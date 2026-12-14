const unsupported = async (): Promise<never> => {
  throw new Error('Code pretty-print is not enabled in this build')
}

export default { format: unsupported }
