(function($){
    "use strict";
    const { __, _x, sprintf } = wp.i18n;

    // counter
    $.pixeStyleSelectorOption['counter-settings'] = {
        'title': 'Counter Settings',
        'device-selector': true,
        'options': {
            'start-number': {
                'title': 'Start Number',
                'type': 'range-input',
                'min': 0,
                'max': 10000,
                'width': '1-2',
                'device-selector': false,
            },
            'end-number': {
                'title': 'End Number',
                'type': 'range-input',
                'min': 0,
                'max': 10000,
                'width': '1-2',
                'device-selector': false,
            },
            'thousand-separator': {
                'title': 'Thousand Sep',
                'type': 'text',
                'width': '1-2',
                'device-selector': false,
            },
            'decimal-separator': {
                'title': 'Decimal Sep',
                'type': 'text',
                'width': '1-2',
                'device-selector': false,
            },
            'prefix': {
                'title': 'Prefix',
                'type': 'text',
                'width': '1-2',
                'device-selector': false,
            },
            'suffix': {
                'title': 'Suffix',
                'type': 'text',
                'width': '1-2',
                'device-selector': false,
            },
            'alignment': {
                'title': 'Alignment',
                'type': 'radioicon',
                'options': 'alignment',
                'width': '1-2'
            },
            'gap': {
                'title': 'Pre/Suffix Spacing',
                'type': 'range-input',
                'range': 'margin',
                'width': '1-1',
            },
            'number-color': {
                'title': 'Number Color',
                'type': 'colordisplay',
                'color-type': 'inline-color',
                'width': '1-2'
            },
            'prefix-color': {
                'title': 'Prefix Color',
                'type': 'colordisplay',
                'color-type': 'inline-color',
                'width': '1-2'
            },
            'suffix-color': {
                'title': 'Suffix Color',
                'type': 'colordisplay',
                'color-type': 'inline-color',
                'width': '1-2'
            }
        }
    }

    // table of contents
    $.pixeStyleSelectorOption['toc-content-color'] = function(){
        return {
            'title': 'Text Color Settings',
            'type': 'tab',
            'options': [{
                slug: 'text-color-d',
                label: 'Number / Bullet',
            },
            {
                slug: 'link-text-color',
                label: 'Heading',
            }, ]
        }
    }
    $.pixeStyleSelectorOption['toc-layout'] = function(){
        return {
            'title': 'Table of Content Settings',
            'options': {
                'title': {
                    'title': 'Heading Text',
                    'type': 'text',
                    'width': '1-1'
                },
                'toggle': {
                    'title': 'Enable Toggle',
                    'type': 'checkbox',
                    'default': 'yes',
                    'width': '1-2'
                },
                'initial': {
                    'title': 'Initial State',
                    'type': 'combobox',
                    'options': {
                        '': 'Open',
                        'close': 'Close'
                    },
                    'width': '1-2',
                    'with-default': false,
                    'condition': { 'toggle': '' }
                }
            }
        };
    }
    $.pixeStyleSelectorOption['toc-content'] = function(){
        return {
            'title': 'Table of Content Settings',
            'options': {
                'style': {
                    'title': 'Style',
                    'type': 'combobox',
                    'options': {
                        '': 'Number',
                        'ul': 'Bullet',
                        'none': 'None',
                    },
                    'width': '1-1',
                    'with-default': false
                },
                'collapse': {
                    'title': 'Hide Sublevels',
                    'type': 'checkbox',
                    'default': 'no',
                    'width': '1-2'
                },
                'hierarchy': {
                    'title': 'Show Hierarchy',
                    'type': 'checkbox',
                    'default': 'yes',
                    'width': '1-2'
                },
                'hierarchy-indent': {
                    'title': 'Hierarchy Indent',
                    'type': 'range-input',
                    'range': 'gap',
                    'width': '1-2',
                },
                'line-spacing': {
                    'title': 'Line Spacing',
                    'type': 'range-input',
                    'range': 'gap',
                    'width': '1-2',
                },
                'tags': {
                    'title': 'Used Tags',
                    'type': 'multi-combobox',
                    'options': {
                        'h1': 'h1',
                        'h2': 'h2',
                        'h3': 'h3',
                        'h4': 'h4',
                        'h5': 'h5',
                        'h6': 'h6',
                    },
                    'width': '1-1',
                    'tip-text': 'Only select the content from "Heading Item"',
                },
            }
        };
    }

    // hamburger button
    $.pixeStyleSelectorOption['hamburger-button-background'] = {
        'title': 'Hamburger Button Style',
        'type': 'tab',
        'options': [{
            slug: 'color-ds',
            label: 'Line Color'
        }, {
            slug: 'bg-border',
            label: 'Outer Border'
        }]
    };
    $.pixeStyleSelectorOption['hamburger-button-settings'] = {
        'title': 'Hamburger Button Settings',
        'options': {
            'line-count': {
                'title': 'Line Count (1-6)',
                'type': 'range-input',
                'min': 1,
                'max': 6,
                'width': '1-2'
            },
            'alignment': {
                'title': 'Alignment',
                'type': 'radioicon',
                'options': 'alignment',
                'width': '1-2'
            },
            'button-width': {
                'title': 'Button Width',
                'type': 'range-input',
                'range': 'button-width',
                'width': '1-2',
            },
            'line-height': {
                'title': 'Line Height',
                'type': 'range-input',
                'range': 'border',
                'width': '1-2',
            },
            'line-radius': {
                'title': 'Line Radius',
                'type': 'range-input',
                'range': 'border',
                'width': '1-2',
            },
            'line-spacing': {
                'title': 'Line Spacing',
                'type': 'range-input',
                'range': 'border',
                'width': '1-2',
            },
            'outer-spacing': {
                'title': 'Outer Spacing',
                'type': 'range-input',
                'range': 'border',
                'width': '1-2',
            },
            'hover-animation': {
                'title': 'Hover Animation',
                'type': 'checkbox',
                'default': 'yes',
                'width': '1-2'
            },
            'x-morph': {
                'title': 'Morph to X',
                'type': 'checkbox',
                'default': 'yes',
                'width': '1-2'
            }
        }
    };

    // table
    $.pixeStyleSelectorOption['table-layout'] = {
        'title': 'Table Settings',
        'options': {
            'header': {
                'title': 'Enable Header',
                'type': 'checkbox',
                'default': 'yes',
                'width': '1-2'
            },
            'footer': {
                'title': 'Enable Footer',
                'type': 'checkbox',
                'default': 'yes',
                'width': '1-2'
            },
            'mobile-mode': {
                'title': 'Small Screen Layout',
                'type': 'combobox',
                'options': {
                    'scroll': 'Horizontal Scroll',
                    'switch': 'Switch Columns'
                },
                'width': '1-1'
            },
            'mobile-device': {
                'title': 'Apply On',
                'type': 'combobox',
                'options': {
                    'mobile': 'Mobile',
                    'tablet': 'Tablet & Mobile'
                },
                'with-default': false,
                'default': 'mobile',
                'width': '1-1',
                'condition': { 'mobile-mode': ['scroll', 'switch'] }
            },
            'mobile-min-width': {
                'title': 'Table Min Width',
                'type': 'range-input',
                'range': 'item-width',
                'width': '1-1',
                'condition': { 'mobile-mode': ['scroll', 'switch'] }
            },
            'mobile-sticky': {
                'title': 'Sticky First Column',
                'type': 'checkbox',
                'default': 'no',
                'width': '1-1',
                'condition': { 'mobile-mode': ['scroll', 'switch'] }
            },
            'mobile-sticky-bg': {
                'title': 'Sticky Column BG',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2',
                'condition': { 'mobile-mode': ['scroll', 'switch'], 'mobile-sticky': 'yes' }
            },
            'switch-description': {
                'type': 'description',
                'description': 'Switch Columns needs the header row and at least 3 columns, otherwise Horizontal Scroll is used with the settings above.',
                'condition': { 'mobile-mode': 'switch' }
            },
            'switch-color': {
                'title': 'Button Text',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2',
                'condition': { 'mobile-mode': 'switch' }
            },
            'switch-bg': {
                'title': 'Button BG',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2',
                'condition': { 'mobile-mode': 'switch' }
            },
            'switch-active-color': {
                'title': 'Active Button Text',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2',
                'condition': { 'mobile-mode': 'switch' }
            },
            'switch-active-bg': {
                'title': 'Active Button BG',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2',
                'condition': { 'mobile-mode': 'switch' }
            }
        }
    }
    $.pixeStyleSelectorOption['table-section-border'] = {
        'title': 'Table Border Settings',
        'type': 'tab',
        'options': ['table-v-border', 'table-h-border']
    }
    $.pixeStyleSelectorOption['table-v-border'] = {
        'title': 'Vertical Border',
        'device-selector': true,
        'options': {
            'v-width': {
                'title': 'Border Width',
                'type': 'range-input',
                'range': 'border',
                'width': '1-2'
            },
            'v-color': {
                'title': 'Border Color',
                'type': 'colorpicker',
                'gradient': false
            }
        }
    }
    $.pixeStyleSelectorOption['table-h-border'] = {
        'title': 'Horizontal Border',
        'device-selector': true,
        'options': {
            'h-width': {
                'title': 'Border Width',
                'type': 'range-input',
                'range': 'border',
                'width': '1-2'
            },
            'h-color': {
                'title': 'Border Color',
                'type': 'colorpicker',
                'gradient': false
            }
        }
    }
    $.pixeStyleSelectorOption['table-border'] = {
        'title': 'Background Styling',
        'type': 'tab',
        'options': ['text-box-bg-border', 'text-box-bg-shadow']
    }
    $.pixeStyleSelectorOption['table-body-bg'] = {
        'title': 'Background Styling',
        'type': 'tab',
        'options': ['table-even-bg', 'table-odd-bg']
    }
    $.pixeStyleSelectorOption['table-even-bg'] = {
        'title': 'Even Row BG',
        'device-selector': true,
        'options': {
            'even-bg': {
                'type': 'colorpicker',
            }
        }
    }
    $.pixeStyleSelectorOption['table-odd-bg'] = {
        'title': 'Odd Row BG',
        'device-selector': true,
        'options': {
            'odd-bg': {
                'type': 'colorpicker',
            }
        }
    }
    $.pixeStyleSelectorOption['table-bg'] = {
        'title': 'Background',
        'device-selector': true,
        'options': {
            'bg': {
                'type': 'colorpicker',
            }
        }
    }

    // tab
    $.pixeStyleSelectorOption['tab-background'] = {
        'title': 'Text Color Settings',
        'options': {
            'tab': {
                'title': 'Tab BG Style',
                'type': 'colordisplay',
                'color-type': 'button-background',
                'width': '1-2'   
            },
            'container': {
                'title': 'Container BG Style',
                'type': 'colordisplay',
                'color-type': 'button-background',
                'width': '1-2'   
            }
        }
    }
    $.pixeStyleSelectorOption['tab-spacing'] = {
        'title': 'Spacing',
        'device-selector': true,
        'options': {
            'padding': {
                'title': 'Tab Padding',
                'type': 'padding'
            },
            'gap': {
                'title': 'Tab Gap',
                'type': 'range-input',
                'range': 'gap',
                'width': '1-2'
            },
            'container-padding': {
                'title': 'Container Padding',
                'type': 'padding'
            },
            'container-margin': {
                'title': 'Container Margin',
                'type': 'margin'
            },
        }
    }

    // side text
    $.pixeStyleSelectorOption['side-text-layout'] = function(){
        return {
            'title': pixe_esc_html(__('Side Text Settings', 'pixebuilder')),
            'device-selector': true,
            'options': {
                'v-align': {
                    'title': 'Vertical Alignment',
                    'type': 'radioicon',
                    'options': 'v-alignment',
                    'width': '1-1',
                },
                'h-align': {
                    'title': 'Horizontal Alignment',
                    'type': 'radioicon',
                    'options': 'h-alignment',
                    'width': '1-1',
                },
                'gap': {
                    'title': 'Gap',
                    'type': 'range-input',
                    'range': 'margin',
                    'width': '1-1',
                },
                'wrap': {
                    'title': 'Text Wrap',
                    'type': 'combobox',
                    'options': {
                        'wrap': pixe_esc_html(__('Wrap', 'pixebuilder')),
                        'nowrap': pixe_esc_html(__('No Wrap', 'pixebuilder')),
                    },
                    'width': '1-1'
                },
            }
        };
    }

    // accordion
    $.pixeStyleSelectorOption['accordion-color'] = {
        'title': 'Text Color Settings',
        'options': {
            'title': {
                'title': 'Text Color',
                'type': 'colordisplay',
                'color-type': 'button-text',
                'width': '1-2'   
            },
            'side-text': {
                'title': 'Side Text Color',
                'type': 'colordisplay',
                'color-type': 'button-text',
                'width': '1-2'   
            }
        }
    }
    $.pixeStyleSelectorOption['accordion-spacing'] = {
        'title': 'Spacing',
        'device-selector': true,
        'options': {
            'padding': {
                'title': 'Padding',
                'type': 'padding'
            },
            'margin': {
                'title': 'Margin',
                'type': 'margin'
            },
            'side-text-gap': {
                'title': 'Side Text Space',
                'type': 'range-input',
                'range': 'gap',
                'width': '1-2'
            },
            'side-text-offset': {
                'title': 'Side Text Offset',
                'type': 'range-input',
                'range': 'gap-minus',
                'width': '1-2'
            }
        }
    };
    $.pixeStyleSelectorOption['accordion-toggle'] = {
        'title': 'Toggle Settings',
        'options': {
            'open': {
                'title': 'Open by Default (Toggle Mode Only)',
                'type': 'checkbox',
                'default': 'no',
                'width': '1-1'
            },
            'side-text': {
                'title': 'Side Text',
                'type': 'textarea',
                'width': '1-1'
            },
            'side-text-position': {
                'title': 'Side Text Position',
                'type': 'combobox',
                'options': {
                    '': 'Left',
                    'right': 'Right'
                },
                'with-default': false,
                'width': '1-1'
            }
        }
    }
    $.pixeStyleSelectorOption['accordion-icon'] = {
        'title': 'Image / Icon',
        'pointer-state': 'active',
        'device-selector': true,
        'options': {
            'plus': {
                'title': 'Plus Icon',
                'type': 'icon',
                'pointer-state': false,
                'device-selector': false
            },
            'minus': {
                'title': 'Minus Icon',
                'type': 'icon',
                'pointer-state': false,
                'device-selector': false
            },
            'width': {
                'title': 'Icon Size',
                'type': 'range-input',
                'range': 'font-size',
                'width': '1-2',
                'pointer-state': false,
                'device-selector': false
            },
            'space': {
                'title': 'Space',
                'type': 'range-input',
                'range': 'gap',
                'width': '1-2',
                'pointer-state': false,
                'device-selector': false
            },
            'bg-width': {
                'title': 'Icon Width',
                'type': 'range-input',
                'range': 'font-size',
                'width': '1-2',
                'pointer-state': false,
                'device-selector': false
            },
            'bg-height': {
                'title': 'Icon Height',
                'type': 'range-input',
                'range': 'font-size',
                'width': '1-2',
                'pointer-state': false,
                'device-selector': false
            },
            'v-offset': {
                'title': 'Vertical Offset',
                'type': 'range-input',
                'range': 'gap-minus',
                'width': '1-2',
                'pointer-state': false,
                'device-selector': false
            },
            'spacing': {
                'title': 'Icon BG Spacing',
                'type': 'ssdisplay',
                'ss-type': 'spacing-nd',
                'ss-icon': 'pixe-svg-spaces',
                'width': '1-2',
                'pointer-state': false
            },
            'bg': {
                'title': 'Icon BG Style',
                'type': 'ssdisplay',
                'ss-type': 'inline-bg-style',
                'ss-icon': 'pixe-svg-color',
                'width': '1-2'
            },
            'color': {
                'title': 'Icon & Svg Color',
                'type': 'colordisplay',
                'width': '1-2',
                'color-type': 'plain-color'
            },
            'position': {
                'title': 'Icon Position',
                'type': 'combobox',
                'options': {
                    '': 'Left',
                    'right': 'Right'
                },
                'width': '1-2',
                'with-default': false,
                'pointer-state': false,
                'device-selector': false
            },
            'align': {
                'title': 'Header Alignment',
                'type': 'combobox',
                'options': { 
                    'flex-start': 'Flex Start',
                    'flex-end': 'Flex End',
                    'center': 'Center',
                    'space-between': 'Space Between',
                },
                'width': '1-2',
                'pointer-state': false,
                'device-selector': false
            }
        }
    };

    // paypal button
    // https://developer.paypal.com/api/nvp-soap/paypal-payments-standard/integration-guide/Appx-websitestandard-htmlvariables/
    $.pixeStyleSelectorOption['paypal-button-settings'] = {
        'title': 'Paypal Button Settings',
        'options': {
            'live': {
                'title': 'Live ( Disable For Test Mode)',
                'type': 'checkbox',
                'default': 'no',
                'width': '1-1'
            },
            'account': {
                'title': 'Paypal Account',
                'type': 'text',
                'width': '1-1'
            },
            'payment-type': {
                'title': 'Payment Type',
                'type': 'combobox',
                'options': {
                    '': 'Checkout',
                    'donation': 'Donation',
                    'subscription': 'Subscription'
                },
                'with-default': false,
                'width': '1-1'
            },
            'heading': {
                'heading': 'Item Details',
                'type': 'heading'
            },
            'name': {
                'title': 'Item Name',
                'type': 'text',
                'width': '1-1'
            },
            'sku': {
                'title': 'SKU',
                'type': 'text',
                'width': '1-1'
            },
            'billing-cycle': {
                'title': 'Billing Cycle',
                'type': 'combobox',
                'options': {
                    '': 'Monthly',
                    'D': 'Daily',
                    'W': 'Weekly',
                    'Y': 'Yearly'
                },
                'with-default': false,
                'width': '1-2',
                'condition': { 'payment-type': 'subscription' }
            },
            'cycle-duration': {
                'title': 'Cycle Duration',
                'type': 'text',
                'width': '1-2',
                'condition': { 'payment-type': 'subscription' }
            },
            'price': {
                'title': 'Price',
                'type': 'text',
                'width': '1-2',
                'condition': { 'payment-type': ['', 'subscription'] }
            },
            'shipping-price': {
                'title': 'Shipping Price',
                'type': 'text',
                'width': '1-2',
                'condition': { 'payment-type': '' }
            },
            'quantity': {
                'title': 'Quantity',
                'type': 'text',
                'width': '1-2',
                'condition': { 'payment-type': '' }
            },
            'donation': {
                'title': 'Donation Type',
                'type': 'combobox',
                'options': {
                    '': 'Fixed',
                    'any': 'Any Amount'
                },
                'with-default': false,
                'condition': { 'payment-type': 'donation' },
                'width': '1-2'
            },
            'amount': {
                'title': 'Amount',
                'type': 'text',
                'width': '1-2',
                'condition': { 'payment-type': 'donation', 'donation': '' }
            },
            'currency': {
                'title': 'Currency',
                'type': 'combobox',
                'options': {
                    '': 'USD',
                    'AUD': 'AUD',
                    'BRL': 'BRL',
                    'CAD': 'CAD',
                    'CNY': 'CNY',
                    'CZK': 'CZK',
                    'DKK': 'DKK',
                    'EUR': 'EUR',
                    'HKD': 'HKD',
                    'HUF': 'HUF',
                    'ILS': 'ILS',
                    'JPY': 'JPY',
                    'MYR': 'MYR',
                    'MXN': 'MXN',
                    'NOK': 'NOK',
                    'NZD': 'NZD',
                    'PHP': 'PHP',
                    'PLN': 'PLN',
                    'GBP': 'GBP',
                    'RUB': 'RUB',
                    'SGD': 'SGD',
                    'SEK': 'SEK',
                    'CHF': 'CHF',
                    'TWD': 'TWD',
                    'THB': 'THB',
                },
                'width': '1-2',
                'with-default': false
            },
            'tax': {
                'title': 'Tax (%)',
                'type': 'text',
                'width': '1-2',
                'condition': { 'payment-type': '' }
            },
            'renewal': {
                'title': 'Renewal',
                'type': 'combobox',
                'options': {
                    '': 'None',
                    'auto': 'Auto Renewal',
                    'fixed': 'Fixed Renewal'
                },
                'with-default': false,
                'condition': { 'payment-type': 'subscription' },
                'width': '1-2'
            },
            'cycles': {
                'title': 'Recurring Cycle(s)',
                'type': 'range-input',
                'min': 2,
                'max': 52,
                'placeholder': '2-52',
                'placeholder-fill': false,
                'width': '1-2',
                'condition': { 'payment-type': 'subscription', 'renewal': 'fixed' },
            },
        }
    }
    $.pixeStyleSelectorOption['paypal-button-link'] = {
        'title': 'Link Settings',
        'options': {
            'link-to': {
                'title': 'Redirect After Payment',
                'type': 'combobox',
                'width': '1-1',
                'options': 'siteLink'
            },
            'custom-url': {
                'title': 'URL',
                'type': 'text',
                'width': '1-1',
                'condition': { 'link-to': 'custom' }
            },
            'post-id': {
                'title': 'Select Post',
                'type': 'combobox',
                'width': '1-1',
                'condition': { 'link-to': 'pixe-callback' },
                'callback': 'post'
            }
        }
    }

    // google map
    $.pixeStyleSelectorOption['google-map-style'] = {
        'title': 'Google Map Style',
        'options': {
            'height': {
                'title': 'Height',
                'type': 'range-input',
                'min': 150,
                'max': 600,
                'width': '1-1'
            },
            'divider': {
                'type': 'divider'
            },
            'blur': {
                'title': 'Blur (px)',
                'type': 'range-input',
                'min': 0,
                'max': 50,
                'width': '1-2'
            },
            'brightness': {
                'title': 'Brightness (%)',
                'type': 'range-input',
                'min': 0,
                'max': 100,
                'width': '1-2'
            },
            'contrast': {
                'title': 'Contrast (%)',
                'type': 'range-input',
                'min': 0,
                'max': 100,
                'width': '1-2'
            },
            'grayscale': {
                'title': 'Grayscale (%)',
                'type': 'range-input',
                'min': 0,
                'max': 100,
                'width': '1-2'
            },
            'hue-rotate': {
                'title': 'Hue (deg)',
                'type': 'range-input',
                'min': 0,
                'max': 360,
                'width': '1-2'
            },
            'invert': {
                'title': 'Invert (%)',
                'type': 'range-input',
                'min': 0,
                'max': 100,
                'width': '1-2'
            },
            'saturate': {
                'title': 'Saturate (%)',
                'type': 'range-input',
                'min': 0,
                'max': 100,
                'width': '1-2'
            },
            'sepia': {
                'title': 'Sepia (%)',
                'type': 'range-input',
                'min': 0,
                'max': 100,
                'width': '1-2'
            },
        }
    }
    $.pixeStyleSelectorOption['google-map-settings'] = {
        'title': 'Google Map Settings',
        'options': {
            'map-mode': {
                'title': 'Map Mode',
                'type': 'combobox',
                'options': {
                    '': 'Place',
                    'view': 'View',
                    'directions': 'Directions',
                    'streetview': 'Streetview',
                    'search': 'Search',
                },
                'with-default': false,
                'width': '1-1'
            },
            'center': {
                'title': 'Center',
                'type': 'text',
                'width': '1-1',
                'placeholder': 'Latitude,Longtitude',
                'placeholder-fill': false,
                'condition': { 'map-mode': ['view', 'streetview'] }
            },
            'origin': {
                'title': 'Origin',
                'type': 'text',
                'width': '1-1',
                'placeholder': 'Location name or use Plus Code',
                'placeholder-fill': false,
                'condition': { 'map-mode': 'directions' }
            },
            'destination': {
                'title': 'Destination',
                'type': 'text',
                'width': '1-1',
                'placeholder': 'Location name or use Plus Code',
                'placeholder-fill': false,
                'condition': { 'map-mode': ['', 'directions', 'search'] }
            },
            'map-type': {
                'title': 'Map Type',
                'type': 'combobox',
                'options': {
                    '': 'Roadmap',
                    'satellite': 'Satellite',
                },
                'with-default': false,
                'width': '1-1',
                'condition': { 'map-mode': ['', 'view', 'directions', 'search'] }
            },
            'heading': {
                'title': 'Heading (Deg)',
                'type': 'range-input',
                'min': '-180',
                'max': '360',
                'width': '1-2',
                'placeholder': '-180 to 360',
                'placeholder-fill': false,
                'condition': { 'map-mode': 'streetview' }
            },
            'pitch': {
                'title': 'Pitch (Deg)',
                'type': 'range-input',
                'min': '-90',
                'max': '90',
                'width': '1-2',
                'placeholder': '-90 to 90',
                'placeholder-fill': false,
                'condition': { 'map-mode': 'streetview' }
            },
            'fov': {
                'title': 'FOV (Deg)',
                'type': 'range-input',
                'min': '10',
                'max': '100',
                'width': '1-2',
                'placeholder': '10 to 100',
                'placeholder-fill': false,
                'condition': { 'map-mode': 'streetview' }
            },
            'zoom': {
                'title': 'Zoom',
                'type': 'range-input',
                'min': 0,
                'max': 21,
                'placeholder': '0-21',
                'placeholder-fill': false,
                'width': '1-1',
                'condition': { 'map-mode': ['', 'view','directions', 'search'] }
            }
        }
    }

    // video
    $.pixeStyleSelectorOption['video-background-settings'] = {
        'title': 'Background Style',
        'type': 'tab',
        'options': ['bg-border', 'bg-shadow', 'bg-mask']
    }
    $.pixeStyleSelectorOption['video-overlay-settings'] = {
        'title': 'Image Overlay Settings',
        'type': 'tab',
        'options': ['video-overlay-image', 'video-overlay-icon']
    }
    $.pixeStyleSelectorOption['video-overlay-image'] = {
        'title': 'Overlay Image',
        'group': 'image',
        'options': {
            'image': {
                'type': 'upload',
                'width': '1-1'
            },
            'position': {
                'title': 'Position',
                'type': 'combobox',
                'width': '1-1',
                'options': 'backgroundPosition',
                'reset-siblings': 2
            },
            'pos-x': {
                'title': 'Offset - X Axis',
                'type': 'range-input',
                'range': 'transform-offset',
                'width': '1-2'
            },
            'pos-y': {
                'title': 'Offset - Y Axis',
                'type': 'range-input',
                'range': 'transform-offset',
                'width': '1-2'
            },
            'repeat': {
                'title': 'Repeat',
                'type': 'combobox',
                'width': '1-2',
                'options': 'backgroundRepeat'
            },
            'size': {
                'title': 'Size',
                'type': 'combobox',
                'width': '1-1',
                'options': 'backgroundSize',
                'reset-siblings': 1
            },
            'scale': {
                'title': 'Scale',
                'type': 'range-input',
                'range': 'background-width',
                'width': 90,
                'hide-reset': true,
                'condition': { 'size': 'custom' }
            },
        }
    }
    $.pixeStyleSelectorOption['video-overlay-icon'] = {
        'title': 'Overlay Icon',
        'group': 'icon',
        'options': {
            'icon': {
                'title': 'Type',
                'type': 'icon',
                'with-none': false
            },
            'width': {
                'title': 'Width',
                'type': 'range-input',
                'range': 'font-size',
                'width': '1-2'
            },
            'color': {
                'title': 'Icon & Svg Color',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2'
            },
        }
    }
    $.pixeStyleSelectorOption['video-settings'] = {
        'title': 'Video Settings',
        'options': {
            'type': {
                'title': 'Video Type',
                'type': 'combobox',
                'options': {
                    '': 'Video (Youtube/Vimeo/File URL)',
                    'self-hosted': 'Video (Self Hosted)'
                },
                'width': '1-1'  
            },
            'url': {
                'title': 'Youtube / Vimeo / File URL',
                'type': 'text',
                'width': '1-1',
                'placeholder': 'https://',
                'condition': {'type': ''}
            },
            'upload':{
                'title': 'Upload Video (MP4)',
                'type': 'upload',
                'condition': {'type': 'self-hosted'},
                'width': '1-1'
            },
            'start-time': {
                'title': 'Start Time (secs)',
                'type': 'range-input',
                'min': 0,
                'max': 600,
                'width': '1-2'
            },
            'end-time': {
                'title': 'End Time (secs)',
                'type': 'range-input',
                'min': 0,
                'max': 600,
                'width': '1-2'
            },
            'loop': {
                'title': 'Loop',
                'type': 'checkbox',
                'default': 'no',
                'width': '1-2'
            },
            'muted': {
                'title': 'Mute',
                'type': 'checkbox',
                'default': 'no',
                'width': '1-2'
            },
            'autoplay': {
                'title': 'Autoplay',
                'type': 'checkbox',
                'default': 'no',
                'width': '1-1',
                'description-top': '"Mute" is required for autoplay function.'
            },
        }
    }

    // icon
    $.pixeStyleSelectorOption['icon-item-settings'] = {
        'title': 'Icon Settings',
        'device-selector': true,
        'pointer-state': true,
        'options': {
            'icon': {
                'title': 'Type',
                'type': 'icon',
                'with-none': false,
                'device-selector': false,
                'pointer-state': false,
            },
            'width': {
                'title': 'Width',
                'type': 'range-input',
                'range': 'font-size',
                'width': '1-2',
                'pointer-state': false,
            },
            'color': {
                'title': 'Icon & Svg Color',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2'
            },
        }
    }
    $.pixeStyleSelectorOption['icon-item-spaces'] = {
        'title': 'Background Spacing',
        'device-selector': true,
        'options': {
            'padding': {
                'title': 'Padding',
                'type': 'padding',
            }
        }
    }

    // spacer
    $.pixeStyleSelectorOption['spacer-settings'] = {
        'title': 'Spacer Settings',
        'device-selector': true,
        'options': {
            'height': {
                'title': 'Spacer Height',
                'type': 'range-input',
                'range': 'padding-px',
                'width': '1-1'
            }
        }
    }

    // progress bar
    $.pixeStyleSelectorOption['progress-bar-color'] = {
        'title': 'Bar Color Settings',
        'type': 'tab',
        'options': ['bar-color', 'bar-bg']
    }
    $.pixeStyleSelectorOption['progress-bar-text-color'] = {
        'title': 'Text Color Settings',
        'type': 'tab',
        'options': ['inline-title-color', 'inline-percent-color']
    }
    $.pixeStyleSelectorOption['progress-bar-settings'] = {
        'title': 'Progress Bar Settings',
        'device-selector': true,
        'options': {
            'type': {
                'title': 'Text Position',
                'type': 'combobox',
                'options': {
                    '': 'Outer',
                    'inner': 'Inner',
                },
                'with-default': false,
                'width': '1-1',
                'device-selector': false,
            },
            'percent': {
                'title': 'Progress Percentage (Fill 0-100)',
                'type': 'range-input',
                'min': 0,
                'max': 100,
                'width': '1-1',
                'device-selector': false,
            },
            'display-percent': {
                'title': 'Show Percentage',
                'type': 'checkbox',
                'default': 'yes',
                'width': '1-1',
                'device-selector': false,
            },
            'text': {
                'title': 'Progress Title Text',
                'type': 'text',
                'width': '1-1',
                'device-selector': false,
            },
            'gap': {
                'title': 'Text Bottom Margin',
                'type': 'range-input',
                'range': 'margin',
                'width': '1-2',
                'condition': { 'type': ['', 'ignore-device'] }
            },
            'height': {
                'title': 'Bar Height',
                'type': 'range-input',
                'range': 'font-size',
                'width': '1-2',
                'condition': { 'type': ['', 'ignore-device'] }
            },
            'padding': {
                'title': 'Padding',
                'type': 'padding',
                'condition': { 'type': ['inner', 'ignore-device'] }
            }
        }
    };

    // divider
    $.pixeStyleSelectorOption['divider-settings'] = {
        'title': 'Divider Settings',
        'device-selector': true,
        'pointer-state': true,
        'options': {
            'style': {
                'title': 'Divider Style',
                'type': 'combobox',
                'options': {
                    'solid': 'Solid',
                    'dashed': 'Dashed',
                    'dotted': 'Dotted',
                    'double': 'Double',
                    'double-2': 'Double 2',
                    'slash': 'Slash',
                    'slash-2': 'Slash 2',
                    'fang': 'Fang',
                    'wave': 'Wave',
                    'wave-2': 'Wave 2',
                    'pulse': 'Pulse',
                    'sound-wave': 'Sound Wave',
                    'zigzag': 'Zigzag',
                    'ribbon': 'Ribbon',
                    'ribbon-2': 'Ribbon 2',
                    'star': 'Star',
                    'heart': 'Heart',
                    'tree': 'Tree',
                    'tree-2': 'Tree 2',
                    'tree-3': 'Tree 3',
                    'plus': 'Plus',
                    'x': 'X'
                },
                'width': '1-1',
                'device-selector': false,
                'pointer-state': false
            },
            'width': {
                'title': 'Width',
                'type': 'range-input',
                'range': 'width',
                'width': '1-2',
                'pointer-state': false
            },
            'height': {
                'title': 'Height',
                'type': 'range-input',
                'range': 'bar-height',
                'width': '1-2',
                'pointer-state': false
            },
            'radius': {
                'title': 'Border Radius',
                'type': 'range-input',
                'range': 'radius',
                'width': '1-2',
                'condition': { 'style': ['', 'solid'] },
                'pointer-state': false,
                'device-selector': false
            },
            'pattern-width': {
                'title': 'Pattern Width',
                'type': 'range-input',
                'range': 'bar-width',
                'width': '1-2',
                'condition': { 'style': ['double-2', 'slash', 'slash-2', 'fang', 'wave', 'wave-2', 'pulse', 'sound-wave', 'zigzag', 'ribbon', 'ribbon-2', 'star', 'heart', 'tree', 'tree-2', 'tree-3', 'plus', 'x'] },
                'pointer-state': false
            },
            'color': {
                'title': 'Divider Color',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2',
                'device-selector': false,
            },
            'alignment': {
                'title': 'Alignment',
                'type': 'radioicon',
                'options': 'alignment',
                'width': '1-2',
                'pointer-state': false
            },
        }
    }
    $.pixeStyleSelectorOption['divider-text'] = {
        'title': 'Text & Icon Settings',
        'pointer-state': true,
        'options': {
            'type': {
                'title': 'Type',
                'type': 'combobox',
                'options': {
                    '': 'None',
                    'text': 'Text',
                    'icon': 'Icon'
                },
                'width': '1-1',
                'with-default': false,
                'pointer-state': false,
            },
            'icon': {
                'title': 'Icon',
                'type': 'icon',
                'with-none': false,
                'pointer-state': false,
                'condition': {'type': 'icon'}
            },
            'text': {
                'title': 'Text',
                'type': 'text',
                'width': '1-1',
                'pointer-state': false,
                'condition': {'type': 'text'}
            },
            'typo': {
                'title': 'Typo Settings',
                'type': 'ssdisplay',
                'ss-icon': 'pixe-svg-typo',
                'ss-type': 'typography',
                'width': '1-2',
                'pointer-state': false,
                'condition': {'type': 'text'}
            },
            'icon-size': {
                'title': 'Icon Size',
                'type': 'range-input',
                'range': 'font-size',
                'width': '1-2',
                'pointer-state': false,
                'condition': { 'type': 'icon' }
            },
            'color': {
                'title': 'Icon / Text Color',
                'type': 'colordisplay',
                'width': '1-2',
                'condition': {'type': ['text', 'icon', 'ignore-state']}
            },
            'alignment': {
                'title': 'Alignment',
                'type': 'radioicon',
                'options': 'alignment',
                'width': '1-2',
                'pointer-state': false,
                'condition': {'type': ['text', 'icon']}
            },
            'gap': {
                'title': 'Space',
                'type': 'range-input',
                'range': 'margin',
                'width': '1-2',
                'pointer-state': false,
                'condition': {'type': ['text', 'icon']}
            },
        }
    }

    // author
    $.pixeStyleSelectorOption['author-link'] = {
        'title': 'Link Settings',
        'options': {
            'link-to': {
                'title': 'Link To',
                'type': 'combobox',
                'width': '1-1',
                'with-default': false,
                'options': {
                    '': 'None',
                    'author': 'Author Archive'
                },
            },
            'target': {
                'title': 'Target',
                'type': 'combobox',
                'width': '1-2',
                'options': 'linkTarget',
                'condition': { 'link-to': 'author' }
            },
            'rel': {
                'title': 'Rel',
                'type': 'text',
                'width': '1-2',
                'condition': { 'link-to': 'author' }
            }
        }
    };
    
    // comment number
    $.pixeStyleSelectorOption['comment-number'] = {
        'title': 'Comment Settings',
        'options': {
            'hide-text': {
                'title': 'Show Only Number',
                'type': 'checkbox',
                'width': '1-1',
                'default': 'no'
            }
        }
    };

    // circular text
    $.pixeStyleSelectorOption['circular-text'] = {
        'title': 'Circular Text Settings',
        'options': {
            'text': {
                'title': 'Text',
                'type': 'textarea',
                'top-description': 'Repeated around the circle. Keep 2-4 words',
                'width': '1-1'
            },
            'separator': {
                'title': 'Separator',
                'type': 'combobox',
                'options': {
                    '': '• Bullet',
                    'dot': '· Middle dot',
                    'dash': '— Dash',
                    'slash': '/ Slash',
                    'star': '* Star',
                    'none': 'None',
                },
                'width': '1-2',
                'with-default': false
            },
            'repeat': {
                'title': 'Repeat',
                'type': 'combobox',
                'options': {
                    '': 'auto',
                    '1x': '1x',
                    '2x': '2x',
                    '3x': '3x',
                    '4x': '4x',
                    '5x': '5x',
                    '6x': '6x',
                },
                'width': '1-2',
                'with-default': false
            },
            'facing': {
                'title': 'Facing',
                'type': 'combobox',
                'options': {
                    '': 'Outside',
                    'inside': 'Inside',
                },
                'width': '1-2',
                'with-default': false
            },
        }
    }
    $.pixeStyleSelectorOption['circular-text-icon'] = {
        'title': 'Icon Settings',
        'options': {
            'icon': {
                'title': 'Icon',
                'type': 'icon',
                'pointer-state': false,
                'device-selector': false,
            },
            'width': {
                'title': 'Icon Size',
                'type': 'range-input',
                'range': 'font-size',
                'width': '1-1',
                'pointer-state': false,
                'device-selector': false
            },
            'bg-width': {
                'title': 'Icon BG Width',
                'type': 'range-input',
                'range': 'font-size',
                'width': '1-2',
                'pointer-state': false,
                'device-selector': false
            },
            'bg-height': {
                'title': 'Icon BG Height',
                'type': 'range-input',
                'range': 'font-size',
                'width': '1-2',
                'pointer-state': false,
                'device-selector': false
            },
            'bg': {
                'title': 'Icon BG Style',
                'type': 'ssdisplay',
                'ss-type': 'inline-bg-style',
                'ss-icon': 'pixe-svg-color',
                'width': '1-2'
            },
            'color': {
                'title': 'Icon & Svg Color',
                'type': 'colordisplay',
                'width': '1-2',
                'color-type': 'plain-color'
            },
        }
    }
    $.pixeStyleSelectorOption['circular-text-circle'] = {
        'title': 'Circle Settings',
        'options': {
            'badge-size': {
                'title': 'Badge Size',
                'type': 'range-input',
                'range': 'item-width',
                'width': '1-2'
            },
            'bg-color': {
                'title': 'BG Color',
                'type': 'ssdisplay',
                'ss-type': 'inline-bg-style',
                'ss-icon': 'pixe-svg-color',
                'width': '1-2'
            },
            'ring-width': {
                'title': 'Ring Width',
                'type': 'range-input',
                'range': 'border',
                'width': '1-2'
            },
            'ring-color': {
                'title': 'Ring Color',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2'
            },
            'ring-style': {
                'title': 'Ring Style',
                'type': 'combobox',
                'options': {
                    '': 'Solid',
                    'dashed': 'Dashed',
                    'dotted': 'Dotted',
                    'double': 'Double',
                },
                'width': '1-2',
                'with-default': false
            },
            'ring-inset': {
                'title': 'Ring Inset',
                'type': 'range-input',
                'range': 'gap-minus',
                'width': '1-2',
                'with-default': false
            },

        }
    }
    $.pixeStyleSelectorOption['circular-text-animation'] = {
        'title': 'Animation Settings',
        'options': {
            'rotate-text': {
                'title': 'Rotate Text',
                'type': 'checkbox',
                'default': 'yes',
                'width': '1-1'
            },
            'mode': {
                'title': 'Mode',
                'type': 'combobox',
                'options': {
                    '': 'Continuous Loop',
                    'link': 'Scroll Linked'
                },
                'width': '1-1',
                'with-default': false,
                'condition': { 'rotate-text': '' }
            },
            'duration': {
                'title': 'Duration Per Turn (ms)',
                'type': 'range-input',
                'min': 100,
                'max': 10000,
                'width': '1-1',
                'condition': { 'mode': '', 'rotate-text': '' }
            },
            'scroll-speed': {
                'title': 'Scroll Speed (ms)',
                'type': 'range-input',
                'min': 0,
                'max': 200,
                'decimal': 2,
                'width': '1-1',
                'condition': { 'mode': 'link', 'rotate-text': '' }
            },
            'direction': {
                'title': 'Direction',
                'type': 'combobox',
                'options': {
                    '': 'Clockwise',
                    'counter-clockwise': 'Counter Clockwise'
                },
                'width': '1-1',
                'with-default': false,
                'condition': { 'rotate-text': '' }
            },
            'on-hover': {
                'title': 'On Hover',
                'type': 'combobox',
                'options': {
                    '': 'No Change',
                    'pause': 'Pause',
                    'reverse': 'Reverse',
                    'speed-up': 'Speed Up'
                },
                'width': '1-1',
                'with-default': false,
                'condition': { 'rotate-text': '' }
            }
        }
    }

    // dismissible
    $.pixeStyleSelectorOption['dismissible-settings'] = {
        'title': 'Dismissible',
        'type': 'tab',
        'options': ['dismissible-behavior', 'dismissible-close', 'dismissible-position']
    }
    $.pixeStyleSelectorOption['dismissible-behavior'] = {
        'title': 'Behavior',
        'options': {
            'enable-dismiss': {
                'title': 'Enable Dismiss',
                'type': 'checkbox',
                'default': 'no',
                'width': '1-1',
                'description-bottom': 'Adds a close button and lets the visitor hide this container.'
            },
            'remember-choice': {
                'title': 'Remember Choice',
                'type': 'combobox',
                'options': {
                    '': "Don't remember (returns on reload)",
                    'session': 'This session only',
                    'day': 'For a number of days',
                    'forever': 'Forever'
                },
                'with-default': false,
                'width': '1-1',
                'condition': { 'enable-dismiss': 'yes' }
            },
            'hide-for-days': {
                'title': 'Hide For (days)',
                'type': 'text',
                'width': '1-1',
                'condition': { 'enable-dismiss': 'yes', 'remember-choice': 'day' }
            },
            'storage-key': {
                'title': 'Storage Key',
                'type': 'text',
                'placeholder': 'auto - container id + content hash',
                'placeholder-fill': false,
                'description-bottom': 'Leave empty for auto. Change it (or edit the text) to show the bar again to everyone who already dismissed it.',
                'width': '1-1',
                'condition': { 'enable-dismiss': 'yes', 'remember-choice': '!' }
            },
            'close-animation': {
                'title': 'Close Animation',
                'type': 'combobox',
                'options': {
                    '': 'Slide Up',
                    'fade': 'Fade',
                    'none': 'None'
                },
                'with-default': false,
                'width': '1-2',
                'condition': { 'enable-dismiss': 'yes' }
            },
            'duration': {
                'title': 'Duration (ms)',
                'type': 'range-input',
                'min': 0,
                'max': 2000,
                'width': '1-2',
                'condition': { 'enable-dismiss': 'yes', 'close-animation': ['', 'fade'] }
            },
            'stop-showing-after-views': {
                'title': 'Stop Showing After N Views',
                'type': 'checkbox',
                'default': 'no',
                'description-bottom': 'Hides itself once it has been seen enough times, even if the visitor never clicks close.',
                'width': '1-1',
                'condition': { 'enable-dismiss': 'yes' }
            },
            'show-times': {
                'title': 'Show (times)',
                'type': 'text',
                'width': '1-2',
                'condition': { 'enable-dismiss': 'yes', 'stop-showing-after-views': 'yes' }
            },
            'then-hide-for-days': {
                'title': 'Then Hide For (days)',
                'type': 'text',
                'width': '1-2',
                'condition': { 'enable-dismiss': 'yes', 'stop-showing-after-views': 'yes' }
            }
        }
    }
    $.pixeStyleSelectorOption['dismissible-close'] = {
        'title': 'Close Button',
        'device-selector': true,
        'pointer-state': true,
        'options': {
            'icon': {
                'title': 'Icon',
                'type': 'icon',
                'pointer-state': false,
                'device-selector': false,
            },
            'width': {
                'title': 'Icon Size',
                'type': 'range-input',
                'range': 'font-size',
                'width': '1-1',
                'pointer-state': false,
            },
            'bg-width': {
                'title': 'Icon BG Width',
                'type': 'range-input',
                'range': 'font-size',
                'width': '1-2',
                'pointer-state': false,
            },
            'bg-height': {
                'title': 'Icon BG Height',
                'type': 'range-input',
                'range': 'font-size',
                'width': '1-2',
                'pointer-state': false,
            },
            'bg': {
                'title': 'Icon BG Style',
                'type': 'ssdisplay',
                'ss-type': 'inline-bg-style',
                'ss-icon': 'pixe-svg-color',
                'width': '1-2'
            },
            'color': {
                'title': 'Icon & SVG Color',
                'type': 'colordisplay',
                'width': '1-2',
                'color-type': 'plain-color'
            },
            'show-button-after': {
                'title': 'Show Button After (ms)',
                'type': 'range-input',
                'min': 0,
                'max': 10000,
                'width': '1-1',
                'pointer-state': false,
                'device-selector': false
            },
            'aria-label': {
                'title': 'Accessible Label (aria label)',
                'type': 'text',
                'width': '1-1',
                'pointer-state': false,
                'device-selector': false
            }
        }
    }
    $.pixeStyleSelectorOption['dismissible-position'] = {
        'title': 'Position',
        'device-selector': true,
        'options': {
            'v-align': {
                'title': 'Vertical Position',
                'type': 'radioicon',
                'options': 'v-alignment',
                'width': '1-1'
            },
            'h-align': {
                'title': 'Horizontal Position',
                'type': 'radioicon',
                'options': 'alignment',
                'width': '1-1'
            },
            'margin': {
                'title': 'Margin',
                'type': 'margin'
            },
            'hide-on': {
                'title': 'Hide Button On',
                'type': 'hide-on-devices',
                'width': '1-1',
                'device-selector': false,
                'description-bottom': 'Same widget as "display content" - switched-off icons are the devices that hide it.'
            }
        }
    }

    // scroll video
    // the editor frame ( the items and the core scripts live there; the settings panel can run in the builder window )
    $.pixeScrollVideoFrame = function(){
        if( !window.pixeEditor && $.pixeBuilder && $.pixeBuilder.iframe && $.pixeBuilder.iframe[0].contentWindow.jQuery ){
            return $.pixeBuilder.iframe[0].contentWindow;
        }
        return window;
    }

    // Scroll background settings ( bg-media.desktop ) -> the config the front end reads ( same as Scroll_Video::get_markup() )
    $.pixeScrollVideoConfig = function(bg){
        bg = bg? bg: {};
        var src = {};
        $.each({ desktop: '', tablet: 'tablet-', mobile: 'mobile-' }, function(device, prefix){
            var url = $.pixeScrollVideoUrl? $.pixeScrollVideoUrl(bg, prefix): '';
            if( url ){ src[device] = url; }
        });
        var timeline = $.map(bg.timeline || [], function(row){
            row = row || {};
            return { type: row.type == 'hold'? 'hold': 'play', seg: row.seg || '', from: row.from || '', to: row.to || '', speed: row.speed || '', screens: row.screens || '' };
        });
        var number = function(value, initial){ return (value === undefined || value === '')? initial: parseFloat(value); };
        return {
            src: src,
            duration: bg.duration? parseFloat(bg.duration): '',
            timeline: timeline,
            speed: bg.speed || 'normal',
            speedCustom: bg['speed-custom']? parseFloat(bg['speed-custom']): '',
            easing: bg.easing || '',
            smooth: number(bg.smooth, 0.085),
            breathe: number(bg.breathe, 6),
            preload: bg.preload || 'lazy',
            reduced: bg['reduced-frame'] || 'poster'
        };
    }

    // timeline rows of a Scroll background : the front end maths ( Pixe.scrollVideoRows() of the scroll-video core script )
    $.pixeScrollVideoRows = function(bg, duration){
        var core = $.pixeScrollVideoFrame().Pixe;
        if( !core || !core.scrollVideoRows ) return [];
        return core.scrollVideoRows($.pixeScrollVideoConfig(bg), duration);
    }

    // scroll length ( screens ) of every timeline segment + the scene height ( vh )
    $.pixeScrollVideoLengths = function(bg, duration){
        var rows = $.pixeScrollVideoRows(bg, duration);
        var total = 0;
        var ret = $.map(rows, function(row){ total += row.length; return row.length; });

        duration = parseFloat(duration) || 0;
        return { segments: ret, total: total, pin: duration? Math.round(100 + total * 100): 0 };
    }

    // segments of a Scroll background timeline as % of the scene ( start / end ) + a label
    $.pixeScrollVideoSegments = function(bg, duration){
        bg = bg? bg: {};
        var rows = $.pixeScrollVideoRows(bg, duration);
        var total = 0, run = 0, plays = 0, holds = 0;
        $.each(rows, function(i, row){ total += row.length; });

        return $.map(rows, function(row, i){
            var start = total? run / total * 100: 0;
            run += row.length;
            var end = total? run / total * 100: 100;
            var label;
            if( row.type == 'hold' ){
                holds++;
                label = 'Hold ' + holds + ' · ' + ((bg.timeline && bg.timeline[i] && bg.timeline[i].screens)? bg.timeline[i].screens: '1') + ' screens';
            }else{
                plays++;
                label = 'Play ' + plays + ' · ' + Math.round(row.from * 10) / 10 + '–' + Math.round(row.to * 10) / 10 + ' s';
            }
            return { type: row.type, seg: row.seg, start: Math.round(start * 10) / 10, end: Math.round(end * 10) / 10, label: label };
        });
    }

    // the segment a 'seg-N' reference points at ( the row numbered N, same as Pixe.scrollVideoSegment() ), null when that row is gone
    $.pixeScrollVideoSegment = function(segments, ref){
        var match = /^seg-(\d+)$/.exec(ref || '');
        if( !segments || !match ) return null;
        return $.grep(segments, function(segment){ return segment.seg == parseInt(match[1]); })[0] || null;
    }

    // the container whose Scroll background is the scroll track of a node ( Scroll Motion sync, Pro Scroll Counter )
    // node = data-id or element · nearest = only the closest container ( a Scroll Motion item runs on its own container )
    // -> { wrapper, bg, segments } or null
    $.pixeGetWrapperScrollTimeline = function(node, nearest){
        var $editor = $.pixeScrollVideoFrame().jQuery || $;
        node = (typeof(node) == 'string')? $editor('[data-id="' + node + '"]').first(): $editor(node);

        var wrapper = node.parent().closest('.pixe-wrapper');
        while( wrapper.length ){
            var settings = wrapper.data('settings') || {};
            var bg = settings['bg-media'] && settings['bg-media'].desktop;
            if( bg && bg.type == 'scroll' ){
                return { wrapper: wrapper, bg: bg, segments: $.pixeScrollVideoSegments(bg, bg.duration) };
            }
            if( nearest ) break;
            wrapper = wrapper.parent().closest('.pixe-wrapper');
        }
        return null;
    }

    // Scroll Motion "Sync to timeline" : st = a - lead-in, pt = b ( pause only ), et = b + lead-out · scene = st 0 / et 100
    $.pixeScrollVideoSyncTriggers = function(motion, bg){
        if( !motion || !motion.sync || !bg ) return null;
        if( motion.sync == 'scene' ) return { st: 0, et: 100 };
        var segment = $.pixeScrollVideoSegment($.pixeScrollVideoSegments(bg, bg.duration), motion.sync);
        if( !segment ) return null;
        var leadIn = parseFloat(motion['sync-in']), leadOut = parseFloat(motion['sync-out']);
        if( isNaN(leadIn) ){ leadIn = 4; }
        if( isNaN(leadOut) ){ leadOut = 3; }
        var round = function(v){ return Math.round(Math.min(Math.max(v, 0), 100) * 10) / 10; };
        return { st: round(segment.start - leadIn), pt: round(segment.end), et: round(segment.end + leadOut) };
    }

    // Scroll Motion Trigger Position ( st / pt / et ) while synced : hidden, the field keeps the computed % ( the manual value stays saved )
    // registered as the input 'callback' of a 'pixe-callback' condition on 'sync', slug ( st / pt / et ) = 'callback-data'
    $.pixeScrollMotionSyncedField = function(input, sync, slug){
        var data = $.pixeSettingsEdit? $.pixeSettingsEdit.activeData: undefined;
        var triggers = sync? $.pixeScrollVideoSyncTriggers((data && data['scroll-motion']) || {}, $.pixeScrollVideoSyncContext()): null;
        var synced = !!(triggers && typeof(triggers[slug]) != 'undefined');
        var field = input.find('.pixe-range-input input[type="text"]');

        input.toggleClass('pixe-sm-synced', synced).attr('title', synced? 'Set by Sync to Timeline': null);
        field.prop('readonly', synced);
        if( synced ){
            field.val(triggers[slug]);
            input.data('sm-synced', true);
        }else if( input.data('sm-synced') ){
            input.data('sm-synced', false);
            input.find('.pixe-range-input input[type="hidden"]').trigger('initvalue');
        }
        // synced = the trigger comes from the timeline row ( shown in the Sync note ), so the field is hidden
        return !synced;
    }

    // container General > Height while the container has a Scroll background : hidden, the timeline sets the height
    // registered as the input 'callback' of a 'pixe-callback' condition on 'bg-media', 'callback-data' = 'note' : the Height field itself also shows a line that says so
    $.pixeScrollVideoHeightField = function(input, bgMedia, note){
        var data = $.pixeSettingsEdit? $.pixeSettingsEdit.activeData: undefined;
        var bg = (data && data['bg-media'])? data['bg-media'].desktop: null;
        var scroll = !!(bg && bg.type == 'scroll');
        if( note ){
            var line = input.next('.pixe-sv-height-note');
            if( scroll && !line.length ){
                line = $('<div class="pixe-input-description pixe-sv-height-note" >Height: set by the Scroll background timeline ( Background › Scroll ).</div>').insertAfter(input);
            }
            line.toggle(scroll);
        }
        return !scroll;
    }

    // the Scroll background ( bg-media.desktop ) of the container that is the scroll track of the node being edited
    $.pixeScrollVideoSyncContext = function(){
        var data = $.pixeSettingsEdit? $.pixeSettingsEdit.activeData: undefined;
        if( !data || !data._id ) return null;
        var timeline = $.pixeGetWrapperScrollTimeline(data._id, true);
        return timeline? timeline.bg: null;
    }
    $.pixeScrollVideoSyncOptions = function(){
        var bg = $.pixeScrollVideoSyncContext();
        if( !bg ) return { '': 'Manual (this container has no Scroll background)' };
        var options = { '': 'Manual', 'scene': 'Whole scene' };
        $.each($.pixeScrollVideoSegments(bg, bg.duration), function(i, segment){
            options['seg-' + segment.seg] = segment.label + ' (' + segment.start + '–' + segment.end + '%)';
        });
        // synced to a row that was removed : the item uses its own triggers until another row is picked
        var data = $.pixeSettingsEdit? $.pixeSettingsEdit.activeData: undefined;
        var current = (data && data['scroll-motion'])? data['scroll-motion'].sync: '';
        if( current && !options[current] ){ options[current] = 'Row not found (uses the manual triggers)'; }
        return options;
    }

    // timeline input ( list of play / hold segments )
    $.pixeScrollVideoTimelineInput = function(settings){
        settings = $.extend({ slug: '', value: undefined, playback: {}, duration: 0 }, settings);

        // compact summary in the panel, the rows are edited in a builder popup ( "Edit Timeline" ) so the panel stays short
        var input = $('<div class="pixe-sv-timeline-input" ></div>');
        input.attr('data-slug', settings.slug);
        input.data('value', settings.value);

        var bar = $('<div class="pixe-sv-timeline-bar" ></div>').appendTo(input);
        var info = $('<div class="pixe-sv-timeline-info" ></div>').appendTo(input);
        var openButton = $('<div class="pixe-ss-button pixe-grey pixe-full pixe-sv-open" >Edit Timeline</div>').appendTo(input);

        // popup content ( rows )
        var editor = $('<div class="pixe-sv-timeline-editor" ></div>');
        var popupBar = $('<div class="pixe-sv-timeline-bar pixe-large" ></div>').appendTo(editor);
        var popupInfo = $('<div class="pixe-sv-timeline-info" ></div>').appendTo(editor);
        editor.append('<div class="pixe-input-description" >Play clip = play the video from one time to another (seconds). Hold = keep the frame still for some screens of scrolling while other elements move. No rows = play the whole video.</div>');
        var list = $('<div class="pixe-sv-timeline-list" ></div>').appendTo(editor);
        var actions = $('<div class="pixe-sv-timeline-actions" ></div>').appendTo(editor);
        actions.append('<div class="pixe-ss-button pixe-small pixe-sv-add" data-type="play" >' + $.pixeGetAdminIcon('plus') + 'Play Clip</div>');
        actions.append('<div class="pixe-ss-button pixe-small pixe-grey pixe-sv-add" data-type="hold" >' + $.pixeGetAdminIcon('plus') + 'Hold</div>');

        var maxTime = settings.duration? Math.ceil(parseFloat(settings.duration) * 10) / 10: 60;
        // every row keeps its number ( 'seg-N' of Scroll Motion sync / Pro Scroll Counter ) when the rows are sorted,
        // a new row counts up from the highest one, a row saved without a number ( older data ) gets its position
        var lastSeg = 0;
        $.each(settings.value || [], function(i, segment){
            var seg = (segment && parseInt(segment.seg) > 0)? parseInt(segment.seg): i + 1;
            lastSeg = Math.max(lastSeg, seg);
        });

        function getRow(segment, index){
            segment = segment? segment: {};
            var isHold = segment.type == 'hold';
            var row = $('<div class="pixe-sv-timeline-row" ></div>');
            row.attr('data-type', isHold? 'hold': 'play');

            row.data('sv-seg', parseInt(segment.seg) > 0? parseInt(segment.seg): (index === undefined? ++lastSeg: index + 1));
            var head = $('<div class="pixe-sv-row-head" ></div>').appendTo(row);
            head.append('<span class="pixe-sv-drag" data-tip-text="Drag to reorder" ></span>');
            head.append('<span class="pixe-sv-row-tag" ></span>');
            head.append('<span class="pixe-sv-row-meta" ></span>');
            head.append('<span class="pixe-sv-remove" data-tip-text="Remove" >' + $.pixeGetAdminIcon('remove') + '</span>');

            var fields = $('<div class="pixe-sv-row-fields" ></div>').appendTo(row);
            if( isHold ){
                $.pixeGetInput('screens', segment.screens, { 'title': 'Length (screens of scrolling)', 'type': 'range-input', 'min': 0, 'max': 100, 'decimal': 1, 'placeholder': '1', 'width': '1-1', 'hide-reset': true }, fields);
            }else{
                $.pixeGetInput('from', segment.from, { 'title': 'From', 'type': 'range-input', 'min': 0, 'max': Math.round(maxTime * 10), 'decimal': 1, 'suffix-text': 's', 'placeholder': '0', 'width': '1-3', 'hide-reset': true }, fields);
                $.pixeGetInput('to', segment.to, { 'title': 'To', 'type': 'range-input', 'min': 0, 'max': Math.round(maxTime * 10), 'decimal': 1, 'suffix-text': 's', 'placeholder': 'end', 'width': '1-3', 'hide-reset': true }, fields);
                $.pixeGetInput('speed', segment.speed? segment.speed: '', {
                    'title': 'Speed', 'type': 'combobox', 'with-default': false, 'width': '1-3', 'hide-reset': true,
                    'options': { '': 'Default', 'slow': 'Slow (more scrolling)', 'normal': 'Normal', 'fast': 'Fast (less scrolling)' }
                }, fields);
            }
            return row;
        }

        function getValue(){
            var value = [];
            list.children('.pixe-sv-timeline-row').each(function(){
                var segment = { type: $(this).attr('data-type'), seg: String($(this).data('sv-seg')) };
                $(this).find('.pixe-sv-row-fields [data-slug]').each(function(){
                    var val = $.pixeGetInputVal($(this));
                    if( val !== '' && val !== null && val !== undefined ){ segment[$(this).attr('data-slug')] = val; }
                });
                value.push(segment);
            });
            return value;
        }

        function drawBar(target, value, lengths){
            var segments = (value && value.length)? value: [{ type: 'play' }];
            target.children().trigger('mouseleave');
            target.empty();
            for( var i = 0; i < segments.length; i++ ){
                var share = lengths.total? lengths.segments[i] / lengths.total: 1 / segments.length;
                var isHold = segments[i].type == 'hold';
                var part = $('<span class="pixe-sv-seg" ></span>').addClass(isHold? 'pixe-hold': 'pixe-play');
                part.css('flex-grow', Math.max(share, 0.02));
                part.attr('data-tip-text', (isHold? 'Hold': 'Play') + ' · ' + Math.round(lengths.segments[i] * 100) + 'vh');
                target.append(part);
            }
        }

        function updateInfo(value){
            var playback = $.extend({}, settings.playback, { timeline: value });
            var lengths = $.pixeScrollVideoLengths(playback, settings.duration);
            var segments = (value && value.length)? value: [{ type: 'play' }];
            var progress = 0, edges = [];
            for( var i = 0; i < segments.length - 1; i++ ){
                progress += lengths.total? lengths.segments[i] / lengths.total: 0;
                edges.push(Math.round(progress * 100) + '%');
            }

            drawBar(bar, value, lengths);
            drawBar(popupBar, value, lengths);

            var text = (value && value.length)? value.length + (value.length == 1? ' row': ' rows'): 'Whole video';
            if( lengths.pin ){ text += ' · scene height ' + lengths.pin.toLocaleString() + 'vh'; }
            if( edges.length ){ text += ' · rows change at ' + edges.join(' · ') + ' of the scene'; }
            var noLength = !settings.duration && $.pixeScrollVideoUrl && $.pixeScrollVideoUrl(settings.playback, '');
            if( !settings.duration ){ text += noLength? ' · can\'t read the video length ( a URL on another host needs CORS, or upload the file ), so the scene height can\'t be set': ' · upload the desktop video to see the lengths'; }
            info.text(text).toggleClass('pixe-sv-warn-text', !!noLength);
            if( noLength ){ info.prepend($.pixeGetAdminIcon('warning', { 'class': 'pixe-sv-warn-icon' })); }
            popupInfo.text(text).toggleClass('pixe-sv-warn-text', !!noLength);

            // row labels : Play 1 / Hold 1 ... + scroll length, a play row's empty From / To show the time it really uses
            var count = { play: 0, hold: 0 };
            var duration = parseFloat(settings.duration) || 0;
            var rows = $.pixeScrollVideoRows(playback, settings.duration);
            list.children('.pixe-sv-timeline-row').each(function(index){
                var type = $(this).attr('data-type');
                count[type]++;
                if( type == 'play' && rows[index] ){
                    // the visible field of the range-input ( the slug is on its hidden input )
                    $(this).find('[data-slug="from"]').siblings('input[type="text"]').attr('placeholder', Math.round(rows[index].from * 10) / 10);
                    $(this).find('[data-slug="to"]').siblings('input[type="text"]').attr('placeholder', duration? Math.round(duration * 10) / 10: 'end');
                }
                $(this).find('.pixe-sv-row-tag').text((type == 'hold'? 'Hold ': 'Play ') + count[type]);
                // unknown until the video length is read ( a play row without "to" runs to the end )
                $(this).find('.pixe-sv-row-meta').text(lengths.segments[index]? Math.round(lengths.segments[index] * 100) + 'vh of scrolling': '—');
            });
        }

        if( settings.value && settings.value.length ){
            $.each(settings.value, function(i, segment){ list.append(getRow(segment, i)); });
        }
        updateInfo(settings.value);

        // drag to reorder ( jQuery UI sortable, as the navigator )
        if( list.sortable ){
            list.sortable({
                handle: '.pixe-sv-drag',
                axis: 'y',
                opacity: 0.8,
                placeholder: 'pixe-sortable-placeholder',
                start: function(e, ui){ ui.item.find('[data-tip-text]').trigger('mouseleave'); },
                update: function(){ update(); }
            });
        }

        function update(){
            var value = getValue();
            updateInfo(value);
            input.data('value', value).trigger('change');
        }

        editor.on('click', '.pixe-sv-add', function(){
            list.append(getRow({ type: $(this).attr('data-type') }));
            update();
        });
        editor.on('click', '.pixe-sv-remove', function(){
            $(this).trigger('mouseleave');
            $(this).closest('.pixe-sv-timeline-row').remove();
            update();
        });
        editor.on('change', '[data-slug]', function(e){
            e.stopPropagation();
            update();
        });
        editor.on('input', '[data-slug]', function(e){ e.stopPropagation(); });

        // builder popup ( same look as the other settings popups )
        var popup;
        openButton.on('click', function(){
            // a click on the button while open closes the popup ( click outside ) - don't reopen it
            if( openButton.hasClass('pixe-target-close') ){ openButton.removeClass('pixe-target-close'); return; }
            if( popup ){ popup.close(); return; }

            var content = $('<div class="pixe-sselector pixe-box-sizing pixe-sv-timeline-popup-content" ></div>');
            var head = $('<div class="pixe-sselector-head" ><div class="pixe-text" >Timeline</div></div>').appendTo(content);
            head.append('<div class="pixe-close" >' + $.pixeGetAdminIcon('cancel') + '</div>');
            $('<div class="pixe-sselector-options pixe-scrollbar" ></div>').append(editor).appendTo(content);
            var foot = $('<div class="pixe-sv-timeline-foot" ><div class="pixe-ss-button pixe-sv-done" >Done</div></div>').appendTo(content);

            var panel = openButton.closest('.pixe-popup');
            if( !panel.length ){ panel = openButton.closest('.pixe-sselector-options, .pixe-sselector, .pixe-input-wrap'); }
            popup = new $.pixePopup({
                content: content,
                target: openButton,
                targetArea: panel.length? panel: undefined,
                targetAreaPos: ['left', 'right'],
                targetPointer: true,
                position: 'left',
                style: 'pixe-style-selector-popup pixe-sv-timeline-popup',
                closeOnMediaSelection: false,
                onClose: function(){
                    editor.find('[data-tip-text]').trigger('mouseleave');
                    editor.detach();
                    $(document).off('keydown.svtimeline');
                    popup = null;
                }
            });
            content.pixeDraggable({ handlerClass: '.pixe-sselector-head', frameSelector: '.pixe-popup' });

            head.on('click', '.pixe-close', function(){ popup.close(); });
            foot.on('click', '.pixe-sv-done', function(){ popup.close(); });
            $(document).on('keydown.svtimeline', function(e){ if( e.key === 'Escape' && popup ){ popup.close(); } });
        });

        return input;
    }

    // wrapper background > Scroll tab ( source + playback in one object, bg-media.desktop )
    // per-device fields of the Scroll background : one full-width field at a time, switched with the device selector
    // ( local switch only - the Scroll settings live in the desktop background, so the builder viewport is not changed )
    $.pixeScrollVideoDeviceField = function(device){
        return function(input){ input.attr('data-sv-device', device); };
    };
    $.pixeScrollVideoDeviceHead = function(title){
        return function(){
            return '<div class="pixe-sv-device-head" ><label>' + title + '</label>' + $.pixeDeviceSelector('desktop') + '</div>';
        };
    };
    $.pixeScrollVideoDeviceSwitch = function(input){
        input.on('click', '[data-device]', function(e){
            e.stopPropagation();
            var device = $(this).attr('data-device');
            var options = input.closest('.pixe-sselector-options');
            options.removeClass('pixe-sv-device-desktop pixe-sv-device-tablet pixe-sv-device-mobile').addClass('pixe-sv-device-' + device);
            options.find('.pixe-sv-device-head [data-device]').removeClass('pixe-active');
            options.find('.pixe-sv-device-head [data-device="' + device + '"]').addClass('pixe-active');
        });
    };

    $.pixeStyleSelectorOption['container-bg-scroll'] = {
        'options': {
            'description': {
                'type': 'description',
                'description': 'Scroll down plays the video, scroll up rewinds it. Add Hold rows in the Timeline to pause while your content appears. <a class="pixe-link" target="_blank" rel="noopener" href="https://docs.pixebuilder.com/scroll-video/" >Learn more</a>'
            },
            'sv-library-card': { 'type': 'html', 'class': 'pixe-sv-library-card-wrap', 'html': function(){ return $.pixeScrollVideoLibraryCard? $.pixeScrollVideoLibraryCard(): ''; } },
            'sv-library': {
                'type': 'button',
                'icon': 'image-browse',
                'button-text': 'Browse Scroll Video Library',
                'button-class': 'pixe-ss-button pixe-full pixe-grey',
                'button-callback': 'scroll-video-library',
                'width': '1-1'
            },
            'sv-own': { 'type': 'description', 'class': 'pixe-sv-or', 'description': 'or use your own video' },
            'sv-own-guide': { 'type': 'html', 'class': 'pixe-sv-guide-wrap', 'html': function(){
                // pixe-link : the editor blocks every other <a> click ( editor.js )
                return '<a class="pixe-sv-guide pixe-link" target="_blank" rel="noopener" href="https://docs.pixebuilder.com/make-your-own-scroll-video/" >' +
                    '<span class="pixe-sv-guide-icon" >' + $.pixeGetAdminIcon('magic') + '</span>' +
                    '<span class="pixe-sv-guide-text" ><span class="pixe-sv-guide-title" >Make your own with AI</span>' +
                    '<span class="pixe-sv-guide-desc" >Step-by-step guide for Gemini and other AI video tools.</span>' +
                    '<span class="pixe-sv-guide-more" >Read the guide &rarr;</span></span>' +
                '</a>';
            } },
            'sv-files-head': { 'type': 'html', 'html': $.pixeScrollVideoDeviceHead('Video & Poster'), 'event': $.pixeScrollVideoDeviceSwitch },
            'video': { 'title': 'Video (MP4) - required', 'type': 'upload', 'media-type': 'video', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('desktop') },
            'video-url': { 'title': 'Or Video URL', 'type': 'text', 'placeholder': 'https://', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('desktop') },
            'tablet-video-note': { 'type': 'description', 'description': 'Optional - leave empty to use the desktop video on tablets.', 'event': $.pixeScrollVideoDeviceField('tablet') },
            'tablet-video': { 'title': 'Tablet Video (MP4)', 'type': 'upload', 'media-type': 'video', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('tablet') },
            'tablet-video-url': { 'title': 'Or Tablet Video URL', 'type': 'text', 'placeholder': 'https://', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('tablet') },
            'mobile-video-note': { 'type': 'description', 'description': 'Optional - leave empty to use the tablet ( or desktop ) video on phones. A portrait video works here.', 'event': $.pixeScrollVideoDeviceField('mobile') },
            'mobile-video': { 'title': 'Mobile Video (MP4)', 'type': 'upload', 'media-type': 'video', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('mobile') },
            'mobile-video-url': { 'title': 'Or Mobile Video URL', 'type': 'text', 'placeholder': 'https://', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('mobile') },
            'poster': { 'title': 'Poster (shown while loading)', 'type': 'upload', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('desktop') },
            'tablet-poster': { 'title': 'Tablet Poster', 'type': 'upload', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('tablet') },
            'mobile-poster': { 'title': 'Mobile Poster', 'type': 'upload', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('mobile') },
            'timeline': { 'title': 'Timeline', 'type': 'scroll-video-timeline', 'width': '1-1' },
            'speed': {
                'title': 'Playback Speed',
                'type': 'combobox',
                'with-default': false,
                'options': {
                    '': 'Normal',
                    'slow': 'Slow (more scrolling)',
                    'fast': 'Fast (less scrolling)',
                    'custom': 'Custom'
                },
                'width': '1-1'
            },
            'speed-custom': { 'title': 'Screens of Scrolling per Second of Video', 'type': 'range-input', 'min': 10, 'max': 300, 'decimal': 2, 'placeholder': '0.5', 'width': '1-1', 'condition': { 'speed': 'custom' } },
            'sv-length-head': { 'type': 'html', 'html': $.pixeScrollVideoDeviceHead('Scene Length'), 'event': $.pixeScrollVideoDeviceSwitch },
            'length-note': { 'type': 'description', 'description': 'Desktop: set by the Timeline and the Playback Speed. Switch to tablet / mobile to make the scene shorter or longer there.', 'event': $.pixeScrollVideoDeviceField('desktop') },
            'tablet-length-note': { 'type': 'description', 'description': 'Leave empty to use the desktop length on tablets.', 'event': $.pixeScrollVideoDeviceField('tablet') },
            'tablet-length': { 'title': 'Tablet Scene Length (% of desktop)', 'type': 'range-input', 'range': { '%': { min: 20, max: 200 } }, 'placeholder': '100', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('tablet') },
            'mobile-length-note': { 'type': 'description', 'description': 'Leave empty to use the tablet length on phones.', 'event': $.pixeScrollVideoDeviceField('mobile') },
            'mobile-length': { 'title': 'Mobile Scene Length (% of desktop)', 'type': 'range-input', 'range': { '%': { min: 20, max: 200 } }, 'placeholder': '100', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('mobile') },
            'smooth': { 'title': 'Smoothing', 'type': 'range-input', 'min': 0, 'max': 1000, 'decimal': 3, 'placeholder': '0.085', 'width': '1-2' },
            'breathe': { 'title': 'Hold Zoom', 'type': 'range-input', 'min': 0, 'max': 100, 'decimal': 1, 'suffix-text': '%', 'placeholder': '6', 'width': '1-2' },
            'smooth-note': { 'type': 'description', 'description': 'Smoothing: smaller = softer glide after the scroll (0.05 soft, 0.2 quick) · 0 = no smoothing. Hold Zoom: a slow push-in while a Hold row keeps the frame still · 0 = off.' },
            'preload': {
                'title': 'Loading',
                'type': 'combobox',
                'with-default': false,
                'options': { '': 'Lazy (when close to the screen)', 'eager': 'Eager (top of the page)' },
                'width': '1-2'
            },
            'reduced-frame': {
                'title': 'Reduced Motion Shows',
                'type': 'combobox',
                'with-default': false,
                'options': { '': 'Poster', 'first': 'First Frame', 'last': 'Last Frame' },
                'width': '1-2'
            },
            'sv-overlay-head': { 'type': 'html', 'html': $.pixeScrollVideoDeviceHead('Overlay'), 'event': $.pixeScrollVideoDeviceSwitch },
            'overlay-color': { 'title': 'Color or Gradient (over the video)', 'type': 'colordisplay', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('desktop') },
            'tablet-overlay-color': { 'title': 'Tablet Color (empty = desktop)', 'type': 'colordisplay', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('tablet') },
            'mobile-overlay-color': { 'title': 'Mobile Color (empty = tablet)', 'type': 'colordisplay', 'width': '1-1', 'event': $.pixeScrollVideoDeviceField('mobile') },
            'pos-x': { 'title': 'Focal Point X', 'type': 'range-input', 'range': { '%': { min: 0, max: 100 } }, 'placeholder': '50', 'width': '1-2' },
            'pos-y': { 'title': 'Focal Point Y', 'type': 'range-input', 'range': { '%': { min: 0, max: 100 } }, 'placeholder': '50', 'width': '1-2' },
            'alt': { 'title': 'Alt Text (screen readers)', 'type': 'text', 'width': '1-1' }
        }
    };
})(jQuery);
