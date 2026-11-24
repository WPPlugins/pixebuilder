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
        typo: __('Typo Preset', 'pixebuilder'),
        typos: __('Typo Presets', 'pixebuilder'),
        fontLibrary: __('Font Library', 'pixebuilder'),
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
        previewSettings: __('Preview Settings', 'pixebuilder'),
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
        importSiteDemoMedia: __('Demo images and videos are for preview. Replace them with your own before you launch.', 'pixebuilder'),
        importSiteTemplatePro: __('Header & footer templates need PixeBuilder Pro — your theme\'s header and footer will be used.', 'pixebuilder'),
        importing: __('Import in Progress', 'pixebuilder'),
        importingContent: __('Please allow 20 seconds to 2 minutes for the background import to complete. Your site performance may be briefly affected. You can find the new content under Pages, Posts, or Templates.', 'pixebuilder'),
        importingComplete: __('Import Complete!', 'pixebuilder'),
        importingCompleteContent: __('The process has finished successfully. All content is now available in your dashboard. You can start editing your new pages immediately.', 'pixebuilder'),
        uploadJson: __('Select and upload your <span>.json file</span>.<br> <strong>Images are not imported automatically</strong> and must be assigned manually.', 'pixebuilder'),
        aiConnectorRequired: __('Configure a provider in the <a href="%s" class="pixe-link" target="_blank" >WordPress AI connector settings</a> to activate the AI Assistant.', 'pixebuilder'),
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
        siteLibraryCaption: __('Browse and import full prebuilt websites to jumpstart your next project.', 'pixebuilder'),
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
        emptyCustomBlocksTitle: __('No custom blocks yet', 'pixebuilder'),
        emptyCustomBlocks: __('Select any item, column, or container in the editor, then go to its <strong>Advanced</strong> tab and choose <strong>Export & Save Block</strong>.', 'pixebuilder'),
        emptyCustomBlocksFull: __('Select any element, column, or container in the editor, open its Advanced tab, and choose Export & Save Block to save it here. You can also import an existing collection via Import JSON.', 'pixebuilder'),
        emptyCustomPagesTitle: __('No custom pages yet', 'pixebuilder'),
        emptyCustomPages: __('To save your current page as a template, click the arrow next to the Update button in the top right, then select <strong>Save Template</strong>.', 'pixebuilder'),
        emptyCustomPagesFull: __('To save a page as a template, click the arrow next to the Update button in the top right and select Save Template. You can also import an existing collection via Import JSON.', 'pixebuilder'),
        emptySyncedBlocks: __('Open <strong>Full Window</strong> mode above, then click <strong>Create Synced Block</strong> button to start building reusable global content.', 'pixebuilder'),
        emptyTemplatesTitle: __('No custom templates yet', 'pixebuilder'),
        emptyTemplates: __('Save any page layout as a template to reuse it across projects — or import an existing collection via Import JSON to get started quickly.', 'pixebuilder'),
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
        proLockTitle: __('Pro License Required', 'pixebuilder'),
        proLockContent: __('A PixeBuilder Pro license is required to use this element. Activate or renew your license to keep building with Pro elements.', 'pixebuilder'),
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
        previewNotice: __('Editor only — doesn\'t change your live page.', 'pixebuilder')
    }
};
