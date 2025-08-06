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
    const imagesDir = './photoai_data'
    const imageFiles = fs.readdirSync(imagesDir).filter(file => file.endsWith('.png'))
    console.log(`Found ${imageFiles.length} local image files`)
    
    // Get packs that still don't have images
    const packsWithoutImages = await prisma.photoPack.findMany({
      where: {
        OR: [
          { previewImageUrl: null },
          { previewImageUrl: '' },
          { previewImageUrl: { startsWith: 'https://' } } // Still using remote URLs
        ]
      },
      select: { id: true, name: true, category: true, description: true }
    })
    
    console.log(`Found ${packsWithoutImages.length} packs without local images`)
    
    // Get already used images to avoid duplicates
    const usedImages = await prisma.photoPack.findMany({
      where: {
        previewImageUrl: { startsWith: '/photoai_data/' }
      },
      select: { previewImageUrl: true }
    })
    
    const usedImageFiles = new Set(
      usedImages.map(pack => pack.previewImageUrl.replace('/photoai_data/', ''))
    )
    
    console.log(`${usedImageFiles.size} images already in use`)
    
    // Get available images
    const availableImages = imageFiles.filter(file => !usedImageFiles.has(file))
    console.log(`${availableImages.length} images available for assignment`)
    
    // Enhanced matching strategies for remaining packs
    const enhancedStrategies = [
      // Strategy 1: Category-based matching
      (pack, files) => {
        const categoryKeywords = {
          'Dating': ['dating', 'tinder', 'bumble', 'hinge', 'match'],
          'Social Media': ['instagram', 'social', 'influencer', 'selfie'],
          'Professional': ['professional', 'headshot', 'business', 'linkedin'],
          'Fashion': ['fashion', 'style', 'luxury', 'glamour'],
          'Travel': ['travel', 'vacation', 'beach', 'city'],
          'Entertainment': ['party', 'nightlife', 'music', 'celebrity'],
          'Lifestyle': ['fitness', 'outdoor', 'casual', 'nature'],
          'General': ['portrait', 'photo', 'ai']
        }
        
        const keywords = categoryKeywords[pack.category] || categoryKeywords['General']
        
        for (const keyword of keywords) {
          const matchingFile = files.find(file => {
            const fileName = file.toLowerCase()
            return fileName.includes(keyword)
          })
          if (matchingFile) return matchingFile
        }
        return null
      },
      
      // Strategy 2: Description keyword matching
      (pack, files) => {
        const description = pack.description.toLowerCase()
        const keywords = ['photo', 'image', 'picture', 'portrait', 'shoot', 'style', 'look']
        
        for (const keyword of keywords) {
          if (description.includes(keyword)) {
            const matchingFile = files.find(file => {
              const fileName = file.toLowerCase()
              return fileName.includes(keyword) || Math.random() < 0.1 // Small random chance
            })
            if (matchingFile) return matchingFile
          }
        }
        return null
      },
      
      // Strategy 3: Sequential assignment based on category
      (pack, files, index) => {
        const categoryPriority = {
          'Professional': 0,
          'Dating': 1,
          'Social Media': 2,
          'Fashion': 3,
          'Travel': 4,
          'Entertainment': 5,
          'Lifestyle': 6,
          'General': 7
        }
        
        const priority = categoryPriority[pack.category] || 7
        const startIndex = (priority * 100 + index) % files.length
        return files[startIndex]
      },
      
      // Strategy 4: Random assignment from high-quality images
      (pack, files) => {
        // Look for images that might be higher quality (more recent timestamps)
        const recentImages = files.filter(file => {
          const timestamp = parseInt(file.split('-')[0])
          return timestamp > 1740000000 // Images from 2025
        })
        
        if (recentImages.length > 0) {
          const randomIndex = Math.floor(Math.random() * recentImages.length)
          return recentImages[randomIndex]
        }
        
        // Fallback to any available image
        if (files.length > 0) {
          const randomIndex = Math.floor(Math.random() * files.length)
          return files[randomIndex]
        }
        
        return null
      }
    ]
    
    // Track assignments
    const assignments = new Map()
    const assignedFiles = new Set()
    let availableFiles = [...availableImages]
    
    // Apply strategies in order
    for (let strategyIndex = 0; strategyIndex < enhancedStrategies.length; strategyIndex++) {
      const strategy = enhancedStrategies[strategyIndex]
      let foundInThisRound = 0
      
      for (let packIndex = 0; packIndex < packsWithoutImages.length; packIndex++) {
        const pack = packsWithoutImages[packIndex]
        
        if (assignments.has(pack.id)) continue // Already assigned
        
        const currentAvailable = availableFiles.filter(file => !assignedFiles.has(file))
        if (currentAvailable.length === 0) break // No more images available
        
        const match = strategy(pack, currentAvailable, packIndex)
        
        if (match) {
          assignments.set(pack.id, match)
          assignedFiles.add(match)
          foundInThisRound++
          console.log(`Strategy ${strategyIndex + 1}: ${pack.name} -> ${match}`)
        }
      }
      
      console.log(`Strategy ${strategyIndex + 1} assigned ${foundInThisRound} images`)
      
      if (assignments.size >= packsWithoutImages.length) break // All assigned
    }
    
    console.log(`\nTotal assignments: ${assignments.size} out of ${packsWithoutImages.length} packs`)
    
    // Update database with assignments
    let updateCount = 0
    let errorCount = 0
    
    for (const [packId, imageFile] of assignments) {
      try {
        const localImagePath = `/photoai_data/${imageFile}`
        
        await prisma.photoPack.update({
          where: { id: packId },
          data: {
            previewImageUrl: localImagePath
          }
        })
        
        updateCount++
        const pack = packsWithoutImages.find(p => p.id === packId)
        console.log(`✅ Updated: ${pack.name} -> ${imageFile}`)
        
      } catch (error) {
        errorCount++
        const pack = packsWithoutImages.find(p => p.id === packId)
        console.error(`❌ Error updating ${pack.name}:`, error.message)
      }
    }
    
    // Final verification
    const finalCheck = await prisma.photoPack.findMany({
      select: { name: true, previewImageUrl: true, category: true }
    })
    
    const finalPacksWithoutImages = finalCheck.filter(pack => 
      !pack.previewImageUrl || 
      pack.previewImageUrl === '' || 
      pack.previewImageUrl.startsWith('https://')
    )
    
    console.log(`\n📊 FINAL RESULTS:`)
    console.log(`=================`)
    console.log(`✅ Successfully updated: ${updateCount} packs`)
    console.log(`❌ Errors: ${errorCount} packs`)
    console.log(`📁 Total packs in database: ${finalCheck.length}`)
    console.log(`🖼️  Packs with local images: ${finalCheck.length - finalPacksWithoutImages.length}`)
    console.log(`❌ Packs still without images: ${finalPacksWithoutImages.length}`)
    console.log(`📈 Final image coverage: ${Math.round(((finalCheck.length - finalPacksWithoutImages.length) / finalCheck.length) * 100)}%`)
    
    if (finalPacksWithoutImages.length > 0) {
      console.log(`\n❌ Remaining packs without images:`)
      finalPacksWithoutImages.forEach(pack => {
        console.log(`   - ${pack.name} (${pack.category})`)
      })
    } else {
      console.log(`\n🎉 SUCCESS: All packs now have local images!`)
    }
    
    // Show usage statistics
    const finalUsedImages = await prisma.photoPack.findMany({
      where: {
        previewImageUrl: { startsWith: '/photoai_data/' }
      },
      select: { previewImageUrl: true }
    })
    
    console.log(`\n📊 Image usage statistics:`)
    console.log(`   - Total local images: ${imageFiles.length}`)
    console.log(`   - Images in use: ${finalUsedImages.length}`)
    console.log(`   - Unused images: ${imageFiles.length - finalUsedImages.length}`)
    console.log(`   - Image utilization: ${Math.round((finalUsedImages.length / imageFiles.length) * 100)}%`)
    
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()