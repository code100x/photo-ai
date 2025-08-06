const { PrismaClient } = require('@prisma/client')
const fs = require('fs')
const path = require('path')

const prisma = new PrismaClient()

async function main() {
  try {
    // Read the extracted pack data
    const packsData = JSON.parse(fs.readFileSync('./extracted_photo_packs.json', 'utf8'))
    console.log(`Found ${packsData.length} packs in extracted data`)
    
    // Read local images directory
    const imagesDir = './apps/web/public'
    const imageFiles = fs.readdirSync(imagesDir).filter(file => file.endsWith('.png'))
    console.log(`Found ${imageFiles.length} local image files`)
    
    // Get existing packs from database
    const existingPacks = await prisma.photoPack.findMany({
      select: { name: true, id: true, previewImageUrl: true }
    })
    
    console.log(`Found ${existingPacks.length} existing packs in database`)
    
    // Create mapping strategies
    const strategies = [
      // Strategy 1: Exact filename match
      (pack, files) => {
        const filename = pack.image.split('/').pop()
        return files.find(file => file === filename)
      },
      
      // Strategy 2: Timestamp and hash match
      (pack, files) => {
        const filename = pack.image.split('/').pop()
        const [timestamp, hash] = filename.replace('.png', '').split('-')
        return files.find(file => file.includes(timestamp) && file.includes(hash))
      },
      
      // Strategy 3: Just timestamp match
      (pack, files) => {
        const filename = pack.image.split('/').pop()
        const timestamp = filename.split('-')[0]
        return files.find(file => file.startsWith(timestamp))
      },
      
      // Strategy 4: Partial hash match (last 8 chars)
      (pack, files) => {
        const filename = pack.image.split('/').pop()
        const parts = filename.replace('.png', '').split('-')
        if (parts.length >= 2) {
          const hashEnd = parts[1].slice(-8)
          return files.find(file => file.includes(hashEnd))
        }
        return null
      },
      
      // Strategy 5: Pack name similarity matching
      (pack, files) => {
        const packSlug = pack.slug
        const nameWords = pack.name.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2)
        
        // Look for files that might match based on pack characteristics
        for (const word of nameWords) {
          const matchingFile = files.find(file => {
            const filenameLower = file.toLowerCase()
            return filenameLower.includes(word)
          })
          if (matchingFile) return matchingFile
        }
        return null
      }
    ]
    
    // Track successful mappings
    const mappings = new Map()
    const used = new Set()
    
    // Apply strategies in order of preference
    for (let strategyIndex = 0; strategyIndex < strategies.length; strategyIndex++) {
      const strategy = strategies[strategyIndex]
      let foundInThisRound = 0
      
      for (const pack of packsData) {
        if (mappings.has(pack.slug)) continue // Already mapped
        
        const availableFiles = imageFiles.filter(file => !used.has(file))
        const match = strategy(pack, availableFiles)
        
        if (match) {
          mappings.set(pack.slug, match)
          used.add(match)
          foundInThisRound++
          console.log(`Strategy ${strategyIndex + 1}: ${pack.name} -> ${match}`)
        }
      }
      
      console.log(`Strategy ${strategyIndex + 1} found ${foundInThisRound} new matches`)
    }
    
    console.log(`\nTotal mapped: ${mappings.size} out of ${packsData.length} packs`)
    console.log(`Remaining unmapped: ${packsData.length - mappings.size}`)
    
    // Now update the database
    let updatedCount = 0
    let addedCount = 0
    let skipCount = 0
    
    // Create prompt templates for different categories
    const promptTemplates = {
      'Dating': 'Generate a high-quality photo of [PERSON] for dating app profile. {description}. Professional lighting, authentic expression, attractive pose.',
      'Social Media': 'Create an Instagram-worthy photo of [PERSON]. {description}. Vibrant colors, engaging composition, social media ready.',
      'Professional': 'Generate a professional photo of [PERSON]. {description}. Business attire, confident pose, clean background.',
      'Travel': 'Create a travel photo of [PERSON]. {description}. Scenic backdrop, natural lighting, vacation vibes.',
      'Fashion': 'Generate a fashion photo of [PERSON]. {description}. Stylish outfit, dynamic pose, fashion-forward lighting.',
      'Entertainment': 'Create a fun party photo of [PERSON]. {description}. Energetic atmosphere, candid moment, vibrant setting.',
      'Lifestyle': 'Generate a lifestyle photo of [PERSON]. {description}. Natural setting, relaxed pose, authentic moment.',
      'Anime/Fantasy': 'Create an anime-style photo of [PERSON]. {description}. Anime aesthetic, vibrant colors, stylized features.',
      'General': 'Generate a high-quality photo of [PERSON]. {description}. Professional composition, excellent lighting, detailed features.'
    }
    
    for (const pack of packsData) {
      // Check if pack already exists by name (case insensitive)
      const existingPack = existingPacks.find(p => 
        p.name.toLowerCase().trim() === pack.name.toLowerCase().trim()
      )
      
      // Get local image path
      const localImageFile = mappings.get(pack.slug)
      const localImagePath = localImageFile ? `/${localImageFile}` : null
      
      if (!localImagePath) {
        console.log(`⚠️  No local image found for: ${pack.name}`)
        skipCount++
        continue
      }
      
      // Create prompt template
      const promptTemplate = promptTemplates[pack.category] || promptTemplates['General']
      const finalPrompt = promptTemplate.replace('{description}', pack.description)
      
      // Extract style keywords from description
      const styleKeywords = []
      const description = pack.description.toLowerCase()
      
      // Common style keywords to extract
      const keywords = [
        'professional', 'casual', 'formal', 'luxury', 'vintage', 'modern', 'artistic',
        'glamour', 'elegant', 'sophisticated', 'trendy', 'stylish', 'fashionable',
        'beach', 'urban', 'outdoor', 'indoor', 'natural', 'studio', 'lifestyle',
        'portrait', 'headshot', 'full body', 'close up', 'candid', 'posed'
      ]
      
      keywords.forEach(keyword => {
        if (description.includes(keyword)) {
          styleKeywords.push(keyword)
        }
      })
      
      // Add category as a style keyword
      styleKeywords.push(pack.category.toLowerCase())
      
      if (existingPack) {
        // Update existing pack
        try {
          await prisma.photoPack.update({
            where: { id: existingPack.id },
            data: {
              previewImageUrl: localImagePath,
              description: pack.description,
              promptTemplate: finalPrompt,
              styleKeywords: styleKeywords,
              popularityScore: pack.position || 0
            }
          })
          console.log(`✅ Updated: ${pack.name}`)
          updatedCount++
        } catch (error) {
          console.error(`❌ Error updating pack ${pack.name}:`, error.message)
        }
      } else {
        // Create new pack
        try {
          const newPack = await prisma.photoPack.create({
            data: {
              name: pack.name,
              description: pack.description,
              category: pack.category,
              promptTemplate: finalPrompt,
              styleKeywords: styleKeywords,
              previewImageUrl: localImagePath,
              isPremium: false,
              popularityScore: pack.position || 0
            }
          })
          console.log(`✨ Added: ${newPack.name}`)
          addedCount++
        } catch (error) {
          console.error(`❌ Error adding pack ${pack.name}:`, error.message)
        }
      }
    }
    
    // Final verification
    const allPacks = await prisma.photoPack.findMany({
      select: { name: true, previewImageUrl: true, category: true }
    })
    
    const packsWithoutImages = allPacks.filter(pack => !pack.previewImageUrl)
    
    console.log(`\n📊 FINAL SUMMARY:`)
    console.log(`=================`)
    console.log(`✅ Updated: ${updatedCount} existing packs`)
    console.log(`✨ Added: ${addedCount} new packs`)
    console.log(`⚠️  Skipped (no image): ${skipCount} packs`)
    console.log(`📁 Total packs in database: ${allPacks.length}`)
    console.log(`🖼️  Packs with images: ${allPacks.length - packsWithoutImages.length}`)
    console.log(`❌ Packs without images: ${packsWithoutImages.length}`)
    console.log(`📈 Image coverage: ${Math.round(((allPacks.length - packsWithoutImages.length) / allPacks.length) * 100)}%`)
    
    if (packsWithoutImages.length > 0) {
      console.log(`\n❌ Remaining packs without images:`)
      packsWithoutImages.forEach(pack => {
        console.log(`   - ${pack.name} (${pack.category})`)
      })
    }
    
    // Show usage statistics
    console.log(`\n📊 Image usage:`)
    console.log(`   - Used: ${used.size} images`)
    console.log(`   - Available: ${imageFiles.length} images`)
    console.log(`   - Unused: ${imageFiles.length - used.size} images`)
    
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()