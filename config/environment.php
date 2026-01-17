<?php
/**
 * Environment Configuration Loader
 * Loads configuration from environment variables with fallbacks
 */

class Environment {
    private static $config = [];
    
    public static function load($file = null) {
        if ($file === null) {
            $file = __DIR__ . '/.env';
        }
        
        if (file_exists($file)) {
            $lines = file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            foreach ($lines as $line) {
                if (strpos(trim($line), '#') === 0) {
                    continue;
                }
                
                list($name, $value) = explode('=', $line, 2);
                $name = trim($name);
                $value = trim($value);
                
                if (!array_key_exists($name, $_ENV)) {
                    $_ENV[$name] = $value;
                }
            }
        }
    }
    
    public static function get($key, $default = null) {
        return $_ENV[$key] ?? $default;
    }
    
    public static function getRequired($key, $default = null) {
        $value = self::get($key);
        if ($value === null) {
            // If default is provided, use it instead of throwing exception
            if ($default !== null) {
                return $default;
            }
            error_log("Warning: Required environment variable '{$key}' is not set");
            return null;
        }
        return $value;
    }
}

// Load environment variables
Environment::load();
