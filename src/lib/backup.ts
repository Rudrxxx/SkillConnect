import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const execAsync = promisify(exec);

interface BackupOptions {
  outputDir?: string;
  collections?: string[];
  compress?: boolean;
}

export class DatabaseBackup {
  private mongoUri: string;
  private dbName: string;

  constructor() {
    this.mongoUri = process.env.MONGODB_URI!;
    if (!this.mongoUri) {
      throw new Error('MONGODB_URI environment variable is required');
    }
    
    // Extract database name from URI
    const match = this.mongoUri.match(/\/([^?]+)/);
    this.dbName = match ? match[1] : 'skillconnect';
  }

  async createBackup(options: BackupOptions = {}): Promise<string> {
    const {
      outputDir = './backups',
      collections = ['userdatas', 'jobs', 'proposals'],
      compress = true
    } = options;

    // Ensure backup directory exists
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupName = `backup-${this.dbName}-${timestamp}`;
    const backupPath = path.join(outputDir, backupName);

    try {
      // Create mongodump command
      const command = `mongodump --uri="${this.mongoUri}" --out="${backupPath}"`;
      
      if (collections.length > 0) {
        // Backup specific collections
        for (const collection of collections) {
          const collectionCommand = `mongodump --uri="${this.mongoUri}" --collection="${collection}" --out="${backupPath}"`;
          await execAsync(collectionCommand);
        }
      } else {
        // Backup entire database
        await execAsync(command);
      }

      // Compress if requested
      if (compress) {
        const tarCommand = `tar -czf "${backupPath}.tar.gz" -C "${outputDir}" "${backupName}"`;
        await execAsync(tarCommand);
        
        // Remove uncompressed directory
        await execAsync(`rm -rf "${backupPath}"`);
        
        console.log(`✅ Backup created: ${backupPath}.tar.gz`);
        return `${backupPath}.tar.gz`;
      }

      console.log(`✅ Backup created: ${backupPath}`);
      return backupPath;
    } catch (error) {
      console.error('❌ Backup failed:', error);
      throw error;
    }
  }

  async restoreBackup(backupPath: string): Promise<void> {
    try {
      let command: string;
      
      if (backupPath.endsWith('.tar.gz')) {
        // Extract compressed backup
        const extractDir = backupPath.replace('.tar.gz', '');
        await execAsync(`tar -xzf "${backupPath}" -C "${path.dirname(backupPath)}"`);
        command = `mongorestore --uri="${this.mongoUri}" --drop "${extractDir}/${this.dbName}"`;
      } else {
        command = `mongorestore --uri="${this.mongoUri}" --drop "${backupPath}/${this.dbName}"`;
      }

      await execAsync(command);
      console.log('✅ Database restored successfully');
    } catch (error) {
      console.error('❌ Restore failed:', error);
      throw error;
    }
  }

  async scheduleBackup(intervalHours: number = 24): Promise<void> {
    const runBackup = async () => {
      try {
        await this.createBackup();
        console.log(`✅ Scheduled backup completed at ${new Date().toISOString()}`);
      } catch (error) {
        console.error('❌ Scheduled backup failed:', error);
      }
    };

    // Run initial backup
    await runBackup();
    
    // Schedule recurring backups
    setInterval(runBackup, intervalHours * 60 * 60 * 1000);
    console.log(`📅 Backup scheduled every ${intervalHours} hours`);
  }
}

// CLI usage
if (require.main === module) {
  const backup = new DatabaseBackup();
  const command = process.argv[2];
  
  switch (command) {
    case 'create':
      backup.createBackup().catch(console.error);
      break;
    case 'restore': {
      const backupPath = process.argv[3];
      if (!backupPath) {
        console.error('Please provide backup path');
        process.exit(1);
      }
      backup.restoreBackup(backupPath).catch(console.error);
      break;
    }
    case 'schedule': {
      const hours = parseInt(process.argv[3]) || 24;
      backup.scheduleBackup(hours).catch(console.error);
      break;
    }
    default:
      console.log('Usage: node backup.js [create|restore|schedule] [options]');
  }
}