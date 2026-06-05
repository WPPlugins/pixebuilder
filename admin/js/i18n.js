const { __, _x, sprintf } = wp.i18n;
const pixei18n = {
    button: {
        confirm: __('Confirm', 'pixebuilder'),
        cancel: __('Cancel', 'pixebuilder'),
        close: __('Close', 'pixebuilder'),
        preview: __('Preview', 'pixebuilder'),
        insert: __('Insert', 'pixebuilder'),
        favourites: __('Favourites', 'pixebuilder'),
        goToPages: __('Go to Pages', 'pixebuilder'),
        aiWriting: __('AI Writing Assistant', 'pixebuilder')
    },
    error: {
        
    },
    preset:{
        typo: __('Typo Presets', 'pixebuilder'),
        icon: __('Icon Presets', 'pixebuilder'),
        color: __('Color Presets', 'pixebuilder'),
        control: __('Control Presets', 'pixebuilder'),
        button: __('Button Preset', 'pixebuilder'),
        variable: __('Variable Manager', 'pixebuilder'),
        newPreset: __('Add New Preset', 'pixebuilder')
    },
    setting: {
        auto: __('Auto', 'pixebuilder'),
        default: __('Default', 'pixebuilder'),
    },
    title: {
    },
    alert: {
        warning: __('Warning', 'pixebuilder'),
        overridePreset: __('Enabling this will permanently override your current typography/controls presets with the ones from this template.', 'pixebuilder'),
        importSiteTitle: __('Full Website Import', 'pixebuilder'),
        importSiteContent: __('This will automatically create new pages in your dashboard. Select the components to import and update your global settings:', 'pixebuilder') +
            '<ul>' +
            '<li><label><input type="checkbox" checked value="template" />' + __('Templates (e.g., Header, Footer)', 'pixebuilder') + '</label></li>' +
            '<li><label><input type="checkbox" checked value="post" />' + __('Posts / Products', 'pixebuilder') + '</label></li>' +
            '<li><label><input type="checkbox" checked value="menu" />' + __('Menus', 'pixebuilder') + '</label></li>' +
            '<li><label><input type="checkbox" checked value="front-page" />' + __('Set As Front Page', 'pixebuilder') + '</label></li>' +
            '<li><label><input type="checkbox" checked value="color" />' + __('Color Presets', 'pixebuilder') + '</label></li>' +
            '<li><label><input type="checkbox" checked value="typo" />' + __('Override Typography Presets', 'pixebuilder') + '</label></li>' +
            '<li><label><input type="checkbox" checked value="controls" />' + __('Override Controls Presets (e.g. Bullet, Navigation, Pagination)', 'pixebuilder') + '</label></li>' +
            '</ul>',
        importing: __('Import in Progress', 'pixebuilder'),
        importingContent: __('Please allow 20 seconds to 2 minutes for the background import to complete. Your site performance may be briefly affected. You can find the new content under Pages, Posts, or Templates.', 'pixebuilder'),
        importingComplete: __('Import Complete!', 'pixebuilder'),
        importingCompleteContent: __('The process has finished successfully. All content is now available in your dashboard. You can start editing your new pages immediately.', 'pixebuilder'),
        uploadJson: __('Select and upload your .json file, but please note that images are not automatically downloaded and must be assigned manually after the import.', 'pixebuilder'),
        aiKeyRequired: __('Generate and enter an API key in the <a href="%s" class="pixe-link" target="_blank" >AI Integration Settings</a> to activate the AI Assistant.', 'pixebuilder'),
        stockImageKeyRequired: __('Generate and enter an API key in the <a href="%s" class="pixe-link" target="_blank" >Stock Image Settings</a> to browse stock images.', 'pixebuilder')
    },
    template: {
        template: __('Templates', 'pixebuilder'),
        templatePart: __('Template Parts', 'pixebuilder'),
        assignTemplate: __('Assign Templates', 'pixebuilder'),
        headers: __('Headers', 'pixebuilder'),
        footers: __('Footers', 'pixebuilder'),
        popups: __('Popups', 'pixebuilder'),
        syncedBlocks: __('Synced Blocks', 'pixebuilder'),
        postTemplates: __('Post Templates', 'pixebuilder'),
        taxonomyTemplates: __('Taxonomy Templates', 'pixebuilder'),
        createSyncedBlock: __('Create Synced Block', 'pixebuilder'),
        customSyncedBlock: __('Custom Synced Blocks', 'pixebuilder'),
        blocks: __('Blocks', 'pixebuilder'),
        sites: __('Websites', 'pixebuilder'),
        siteLibrary: __('Website Library', 'pixebuilder'),
        customBlocks: __('Custom Blocks', 'pixebuilder'),
        customPages: __('Custom Pages', 'pixebuilder'),
        viewPages: __('View Pages', 'pixebuilder'),
        pageAmount: __('%d Pages', 'pixebuilder'),
        importSite: __('Import Website', 'pixebuilder'),
        importFullSite: __('Import Full Website', 'pixebuilder'),
        prebuiltHeaders: __('Prebuilt Headers', 'pixebuilder'),
        prebuiltFooters: __('Prebuilt Footers', 'pixebuilder'),
        prebuiltPopups: __('Prebuilt Popups', 'pixebuilder'),
        emptyFavouriteBlocksTitle: __('No favourites yet', 'pixebuilder'),
        emptyFavouriteBlocks: __('To save one here, hover over an item and click the heart icon to add it to your list.', 'pixebuilder'),
        emptyCustomBlocks: __('Select any item, column, or container in the editor, then go to its <strong>Advanced</strong> tab and choose <strong>Export & Save Block</strong>.', 'pixebuilder'),
        emptyCustomPages: __('To save your current page as a template, click the arrow next to the Update button in the top right, then select <strong>Save Template</strong>.', 'pixebuilder'),
        emptySyncedBlocks: __('You haven\'t created any Synced Blocks. Click the \'Create Synced Block\' button to start building reusable global content.', 'pixebuilder'),
        emptySyncedBlocks2: __('Open <strong>Full Window</strong> mode above, then click <strong>Create Synced Block</strong> button to start building reusable global content.', 'pixebuilder'),
        emptyHeaders: __('You haven\'t created a header. Click the \'Create\' button in the top right corner to design your first custom header.', 'pixebuilder'),
        emptyFooters: __('You haven\'t created a footer. Click the \'Create\' button in the top right corner to design your first custom footer.', 'pixebuilder'),
        emptyPopups: __('You haven\'t created any popups. Click the \'Create\' button in the top right corner to design your first custom popup.', 'pixebuilder'),
        emptyPostTemplates: __('You haven\'t created a Post Item Template. Click the \'Create\' button in the top right corner to design your first template for displaying post loops.', 'pixebuilder'),
        emptyTaxonomyTemplates: __('You haven\'t created a Taxonomy Item Template. Click the \'Create\' button in the top right corner to design your first template for displaying taxonomy items (like categories or tags).', 'pixebuilder'),
        emptyTemplates: __('You haven\'t created a template. Click the \'Create\' button (top right) to design your first one. You can use these templates to assign custom parts like headers and footers.', 'pixebuilder'),
        copyThisTemplate: __('Copy This Template', 'pixebuilder')
    },
    upgrade: {
        upgrade: __('Upgrade', 'pixebuilder'),
        upgradeNow: __('Upgrade Now', 'pixebuilder'),
        upgradeContent: __('Upgrade now to unlock all features and enjoy full access to advanced tools, enhanced performance, and premium support.', 'pixebuilder'),
        title: __('Upgrade Your Pixebuilder Plan', 'pixebuilder'),
        titleSmall: __('Upgrade Your Plan', 'pixebuilder'),
        caption: __('Unlock your full design potential today!', 'pixebuilder'),
        builderCaption: __('Upgrading your plan gives you access to even more powerful features, ensuring your WordPress site is intuitive, efficient, and fast.', 'pixebuilder'),
        block: __('Upgrade your plan to gain essential tools for design reuse:', 'pixebuilder') + 
            '<ul>' +
            '<li>' + __('Save Custom Blocks', 'pixebuilder') + '</li>' +
            '<li>' + __('Save Custom Pages', 'pixebuilder') + '</li>' +
            '<li>' + __('Synced Blocks (Update once, change everywhere!)', 'pixebuilder') + '</li>' +
            '</ul>',
        renewNow: __('Renew Now', 'pixebuilder'),
        renewLicense: __('Renew License', 'pixebuilder'),
        renewTitle: __('License Renewal Required', 'pixebuilder'),
        renewContent: __('Your license has expired. Renew your subscription to regain access to all Pro elements and continue building.', 'pixebuilder'),
        renewContent2: __('Your license has expired. You must renew your plan to re-enable access to all advanced building elements.', 'pixebuilder'),
        aiWritingTitle: __('Unlock AI Writing', 'pixebuilder'),
        aiWritingContent: __('Upgrade to PixeBuilder Pro to unlock AI text generation', 'pixebuilder'),
        aiImageTitle: __('Create Images with AI', 'pixebuilder'),
        aiImageContent: __('Upgrade to PixeBuilder Pro to unlock AI Image Generation.', 'pixebuilder'),
        stockImageHead: __('Stock Image Library', 'pixebuilder'),
        stockImageTitle: __('Browse Stock Images', 'pixebuilder'),
        stockImageContent: __('Upgrade to PixeBuilder Pro to instantly search and insert high-resolution stock photos.', 'pixebuilder'),
        upgradeImport: __('Upgrade to Import Website', 'pixebuilder'),
        seeProPlans: __('See Pro Plans', 'pixebuilder'),
        controlCaption: __('Navigation Controls locked', 'pixebuilder'),
        controlDescription: __('Style and control every navigation element across your sliders and carousels, sitewide.', 'pixebuilder'),
        buttonCaption: __('Button presets locked', 'pixebuilder'),
        buttonDescription: __('Apply consistent button styles across every block with one click.', 'pixebuilder'),
        iconCaption: __('Icon Presets Locked', 'pixebuilder'),
        iconDescription: __('Save icon styles once and reuse them across every block. Keep your iconography sharp and consistent, sitewide.', 'pixebuilder'),
        templateCaption: __('Template builders locked', 'pixebuilder'),
        templateDescription: __('Build and reuse headers, footers, and custom templates across your entire site, all from one place.', 'pixebuilder'),
        blockCaption: __('Custom Library Locked', 'pixebuilder'),
        blockDescription: __('Save your own blocks and pages once, then reuse them across every project and site.', 'pixebuilder'),
        variableCaption: __('Variable Manger Locked', 'pixebuilder'),
        variableDescription: __('Define colors, spacing, and typography once as reusable variables, then update your entire site from a single source of truth..', 'pixebuilder'),
    },
    description: {
    }
};